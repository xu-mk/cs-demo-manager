import {
  filesFromDirectoryHandle,
  filesFromFileList,
  filesFromUrls,
  parseCsdaFiles,
} from './parse-csda';
import { createPlayer } from './player';
import type { PlayerPosition, RoundInfo } from './types';

const statusEl = document.querySelector('#status') as HTMLElement;
const metaEl = document.querySelector('#meta') as HTMLElement;
const roundsEl = document.querySelector('#rounds') as HTMLElement;
const playersEl = document.querySelector('#players') as HTMLElement;
const canvas = document.querySelector('#radar') as HTMLCanvasElement;
const playBtn = document.querySelector('#play') as HTMLButtonElement;
const prevRoundBtn = document.querySelector('#prev-round') as HTMLButtonElement;
const nextRoundBtn = document.querySelector('#next-round') as HTMLButtonElement;
const speedSelect = document.querySelector('#speed') as HTMLSelectElement;
const seekInput = document.querySelector('#seek') as HTMLInputElement;
const tickLabel = document.querySelector('#tick-label') as HTMLElement;
const openFolderBtn = document.querySelector('#open-folder') as HTMLButtonElement;
const openFilesInput = document.querySelector('#open-files') as HTMLInputElement;
const loadSampleBtn = document.querySelector('#load-sample') as HTMLButtonElement;

let rounds: RoundInfo[] = [];
let currentRound = 1;

const player = createPlayer(canvas, {
  onMeta(text) {
    metaEl.textContent = text;
  },
  onRounds(nextRounds, current) {
    rounds = nextRounds;
    currentRound = current;
    roundsEl.innerHTML = '';
    for (const round of nextRounds) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `round-btn${round.number === current ? ' active' : ''}`;
      button.textContent = `R${round.number}  ${round.teamAScore}:${round.teamBScore}  ${round.teamAName} vs ${round.teamBName}`;
      button.addEventListener('click', () => {
        player.setRound(round.number);
      });
      roundsEl.append(button);
    }
  },
  onPlayers(positions: PlayerPosition[]) {
    playersEl.innerHTML = '';
    const alive = positions.filter((p) => p.isAlive).sort((a, b) => a.side - b.side || a.playerName.localeCompare(b.playerName));
    for (const position of alive) {
      const row = document.createElement('div');
      row.className = 'player-row';
      const sideClass = position.side === 3 ? 'ct' : position.side === 2 ? 't' : '';
      row.innerHTML = `<span class="${sideClass}">${position.playerName}</span><span>HP ${position.health} · ${position.activeWeaponName || '-'}</span>`;
      playersEl.append(row);
    }
  },
  onTick(tick, start, end, playing) {
    seekInput.min = String(start);
    seekInput.max = String(end);
    seekInput.value = String(tick);
    tickLabel.textContent = String(tick);
    playBtn.textContent = playing ? '暂停' : '播放';
  },
  onStatus(text, isError = false) {
    statusEl.textContent = text;
    statusEl.classList.toggle('error', isError);
  },
});

function setControlsEnabled(enabled: boolean) {
  playBtn.disabled = !enabled;
  prevRoundBtn.disabled = !enabled;
  nextRoundBtn.disabled = !enabled;
  speedSelect.disabled = !enabled;
  seekInput.disabled = !enabled;
}

async function loadFromFiles(files: Map<string, string>, label: string) {
  statusEl.textContent = '正在解析 CSDA 导出…';
  statusEl.classList.remove('error');
  const bundle = await parseCsdaFiles(files, label);
  await player.load(bundle);
  setControlsEnabled(true);
}

openFolderBtn.addEventListener('click', async () => {
  try {
    const showDirectoryPicker = (
      window as Window & {
        showDirectoryPicker?: () => Promise<{
          name: string;
          entries: () => AsyncIterableIterator<[string, { kind: string; getFile?: () => Promise<File> }]>;
        }>;
      }
    ).showDirectoryPicker;

    if (!showDirectoryPicker) {
      statusEl.textContent = '当前浏览器不支持目录选择，请改用「选择文件」多选 out 目录中的 csv。';
      statusEl.classList.add('error');
      return;
    }
    const handle = await showDirectoryPicker();
    const files = await filesFromDirectoryHandle(handle);
    await loadFromFiles(files, handle.name);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return;
    }
    console.error(error);
    statusEl.textContent = error instanceof Error ? error.message : String(error);
    statusEl.classList.add('error');
  }
});

openFilesInput.addEventListener('change', async () => {
  try {
    if (!openFilesInput.files?.length) {
      return;
    }
    const files = await filesFromFileList(openFilesInput.files);
    await loadFromFiles(files, 'selected files');
  } catch (error) {
    console.error(error);
    statusEl.textContent = error instanceof Error ? error.message : String(error);
    statusEl.classList.add('error');
  } finally {
    openFilesInput.value = '';
  }
});

loadSampleBtn.addEventListener('click', async () => {
  try {
    const files = await filesFromUrls({
      'sample_demo.csv': '/sample/sample_demo.csv',
      'sample_rounds.csv': '/sample/sample_rounds.csv',
      'sample_positions.csv': '/sample/sample_positions.csv',
      'sample_kills.csv': '/sample/sample_kills.csv',
    });
    await loadFromFiles(files, 'sample');
  } catch (error) {
    console.error(error);
    statusEl.textContent = error instanceof Error ? error.message : String(error);
    statusEl.classList.add('error');
  }
});

playBtn.addEventListener('click', () => player.toggle());
prevRoundBtn.addEventListener('click', () => {
  const index = rounds.findIndex((r) => r.number === currentRound);
  if (index > 0) {
    player.setRound(rounds[index - 1].number);
  }
});
nextRoundBtn.addEventListener('click', () => {
  const index = rounds.findIndex((r) => r.number === currentRound);
  if (index >= 0 && index < rounds.length - 1) {
    player.setRound(rounds[index + 1].number);
  }
});
speedSelect.addEventListener('change', () => {
  player.setSpeed(Number(speedSelect.value));
});
seekInput.addEventListener('input', () => {
  player.seek(Number(seekInput.value));
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' && !playBtn.disabled) {
    event.preventDefault();
    player.toggle();
  }
});
