import { findMapMeta, type MapMeta } from './maps';
import type { KillInfo, MatchBundle, PlayerPosition, RoundInfo } from './types';

const TEAM_T = '#e0ae31';
const TEAM_CT = '#5d79ae';
const SIDE_T = 2;
const SIDE_CT = 3;

function degreesToRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

/** World -> radar pixels when canvas is drawn at the radar PNG's native size. */
function worldToRadar(map: MapMeta, x: number, y: number) {
  return {
    x: (x - map.posX) / map.scale,
    y: (map.posY - y) / map.scale,
  };
}

export type PlayerController = {
  load: (bundle: MatchBundle) => Promise<void>;
  setRound: (roundNumber: number) => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  setSpeed: (speed: number) => void;
  seek: (tick: number) => void;
  destroy: () => void;
};

type UiHooks = {
  onMeta: (text: string) => void;
  onRounds: (rounds: RoundInfo[], current: number) => void;
  onPlayers: (players: PlayerPosition[]) => void;
  onTick: (tick: number, start: number, end: number, playing: boolean) => void;
  onStatus: (text: string, isError?: boolean) => void;
};

export function createPlayer(canvas: HTMLCanvasElement, ui: UiHooks): PlayerController {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('无法创建 canvas 2d context');
  }

  let bundle: MatchBundle | undefined;
  let map: MapMeta | undefined;
  let radarImage: HTMLImageElement | undefined;
  let currentRound = 1;
  let currentTick = 0;
  let startTick = 0;
  let endTick = 0;
  let isPlaying = false;
  let speed = 1;
  let rafId = 0;
  let lastFrameTime = 0;
  let tickAccumulator = 0;
  let sortedTicks: number[] = [];
  let tickIndex = 0;

  const roundPositions = () => bundle?.positionsByRound.get(currentRound);
  const roundKills = () => bundle?.killsByRound.get(currentRound) ?? [];

  const nearestTickIndex = (tick: number) => {
    if (sortedTicks.length === 0) {
      return 0;
    }
    let lo = 0;
    let hi = sortedTicks.length - 1;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (sortedTicks[mid] < tick) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    if (lo > 0 && Math.abs(sortedTicks[lo - 1] - tick) <= Math.abs(sortedTicks[lo] - tick)) {
      return lo - 1;
    }
    return lo;
  };

  const drawDeaths = (kills: KillInfo[]) => {
    if (!map) {
      return;
    }
    for (const kill of kills) {
      if (kill.tick > currentTick) {
        continue;
      }
      const { x, y } = worldToRadar(map, kill.victimX, kill.victimY);
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = 'rgba(220, 50, 50, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -6);
      ctx.lineTo(6, 6);
      ctx.moveTo(6, -6);
      ctx.lineTo(-6, 6);
      ctx.stroke();
      ctx.restore();
    }
  };

  const drawPlayers = (positions: PlayerPosition[]) => {
    if (!map) {
      return;
    }
    for (const position of positions) {
      if (!position.isAlive) {
        continue;
      }
      const { x, y } = worldToRadar(map, position.x, position.y);
      const color = position.side === SIDE_CT ? TEAM_CT : position.side === SIDE_T ? TEAM_T : '#999';
      const radius = 8;

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#fff';
      ctx.stroke();

      if (position.health < 100) {
        ctx.beginPath();
        ctx.fillStyle = '#d7373f99';
        const percentage = position.health / 100;
        const startAngle = -Math.PI / 2;
        const endAngle = startAngle + Math.PI * 2 * -percentage;
        ctx.arc(x, y, 7, startAngle, endAngle);
        ctx.lineTo(x, y);
        ctx.fill();
      }

      const angle = -degreesToRadians(position.yaw);
      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#fff';
      ctx.moveTo(x, y);
      ctx.lineTo(x + 12 * Math.cos(angle), y + 12 * Math.sin(angle));
      ctx.stroke();

      ctx.font = '11px ui-sans-serif, system-ui, sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(position.playerName, x - 16, y + 20);

      if (position.hasBomb) {
        ctx.fillStyle = '#f0c040';
        ctx.fillRect(x + 4, y - 16, 8, 8);
      }
    }
  };

  const render = () => {
    if (!bundle || !map || !radarImage) {
      return;
    }

    const radarSize = radarImage.naturalWidth || 1024;
    if (canvas.width !== radarSize || canvas.height !== radarSize) {
      canvas.width = radarSize;
      canvas.height = radarSize;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(radarImage, 0, 0, radarSize, radarSize);

    const byTick = roundPositions();
    const sampleTick = sortedTicks[tickIndex] ?? currentTick;
    const positions = byTick?.get(sampleTick) ?? [];
    drawDeaths(roundKills());
    drawPlayers(positions);
    ui.onPlayers(positions);
    ui.onTick(currentTick, startTick, endTick, isPlaying);
  };

  const syncRoundBounds = () => {
    const round = bundle?.rounds.find((r) => r.number === currentRound);
    const byTick = roundPositions();
    sortedTicks = [...(byTick?.keys() ?? [])].sort((a, b) => a - b);
    startTick = round?.freezeTimeEndTick ?? sortedTicks[0] ?? 0;
    endTick = round?.endOfficiallyTick ?? sortedTicks[sortedTicks.length - 1] ?? startTick;
    if (sortedTicks.length > 0) {
      if (currentTick < startTick || currentTick > endTick) {
        currentTick = startTick;
      }
      tickIndex = nearestTickIndex(currentTick);
      currentTick = sortedTicks[tickIndex] ?? currentTick;
    }
  };

  const frame = (now: number) => {
    if (!isPlaying || !bundle) {
      return;
    }
    if (!lastFrameTime) {
      lastFrameTime = now;
    }
    const elapsed = (now - lastFrameTime) / 1000;
    lastFrameTime = now;
    tickAccumulator += elapsed * bundle.demo.tickrate * speed;

    while (tickAccumulator >= 1) {
      tickAccumulator -= 1;
      currentTick += 1;
      if (currentTick > endTick) {
        currentTick = endTick;
        isPlaying = false;
        break;
      }
    }
    tickIndex = nearestTickIndex(currentTick);
    render();

    if (isPlaying) {
      rafId = requestAnimationFrame(frame);
    }
  };

  const loadRadar = async (demoGame: string, mapName: string) => {
    map = findMapMeta(mapName, demoGame);
    if (!map) {
      throw new Error(`未找到地图校准数据: ${mapName} (${demoGame})`);
    }

    const folder = map.game === 'CSGO' ? 'csgo' : 'cs2';
    radarImage = await loadImage(`/maps/${folder}/radars/${mapName}.png`);
  };

  return {
    async load(next) {
      cancelAnimationFrame(rafId);
      isPlaying = false;
      bundle = next;
      currentRound = next.rounds[0]?.number ?? [...next.positionsByRound.keys()].sort((a, b) => a - b)[0] ?? 1;
      await loadRadar(next.demo.game, next.demo.mapName);
      syncRoundBounds();
      ui.onMeta(
        `${next.demo.mapName} · ${next.demo.game} · tickrate ${next.demo.tickrate} · ${next.rounds.length} rounds · ${next.sourceLabel}`,
      );
      ui.onRounds(next.rounds, currentRound);
      render();
      ui.onStatus(`已加载 ${next.demo.mapName}，当前回合 ${currentRound}`);
    },
    setRound(roundNumber) {
      if (!bundle) {
        return;
      }
      currentRound = roundNumber;
      isPlaying = false;
      cancelAnimationFrame(rafId);
      syncRoundBounds();
      ui.onRounds(bundle.rounds, currentRound);
      render();
    },
    play() {
      if (!bundle || isPlaying) {
        return;
      }
      if (currentTick >= endTick) {
        currentTick = startTick;
        tickIndex = nearestTickIndex(currentTick);
      }
      isPlaying = true;
      lastFrameTime = 0;
      tickAccumulator = 0;
      rafId = requestAnimationFrame(frame);
      ui.onTick(currentTick, startTick, endTick, true);
    },
    pause() {
      isPlaying = false;
      cancelAnimationFrame(rafId);
      ui.onTick(currentTick, startTick, endTick, false);
    },
    toggle() {
      if (isPlaying) {
        this.pause();
      } else {
        this.play();
      }
    },
    setSpeed(nextSpeed) {
      speed = nextSpeed;
    },
    seek(tick) {
      currentTick = Math.min(Math.max(tick, startTick), endTick);
      tickIndex = nearestTickIndex(currentTick);
      render();
    },
    destroy() {
      cancelAnimationFrame(rafId);
    },
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`图片加载失败: ${src}`));
    image.src = src;
  });
}
