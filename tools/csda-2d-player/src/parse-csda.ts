import { parseCsv, toBool, toNumber } from './csv';
import type { DemoInfo, KillInfo, MatchBundle, PlayerPosition, RoundInfo } from './types';

type FileMap = Map<string, string>;

const POSITION_COLUMNS = [
  'frame',
  'tick',
  'is_alive',
  'x',
  'y',
  'z',
  'yaw',
  'flash_duration_remaining',
  'side',
  'money',
  'health',
  'armor',
  'has_helmet',
  'has_bomb',
  'has_defuse_kit',
  'is_ducking',
  'is_airborne',
  'is_scoping',
  'is_defusing',
  'is_planting',
  'is_grabbing_hostage',
  'active_weapon_name',
  'equipments',
  'grenades',
  'pistols',
  'smgs',
  'rifles',
  'heavy',
  'player_steam_id',
  'player_name',
  'round_number',
  'match_checksum',
] as const;

const ROUND_COLUMNS = [
  'number',
  'start_tick',
  'start_frame',
  'freeze_time_end_tick',
  'freeze_time_end_frame',
  'end_tick',
  'end_frame',
  'end_officially_tick',
  'end_officially_frame',
  'team_a_name',
  'team_b_name',
  'team_a_score',
  'team_b_score',
  'team_a_side',
  'team_b_side',
  'team_a_start_money',
  'team_b_start_money',
  'team_a_equipment_value',
  'team_b_equipment_value',
  'team_a_money_spent',
  'team_b_money_spent',
  'team_a_economy_type',
  'team_b_economy_type',
  'duration',
  'end_reason',
  'winner_name',
  'winner_side',
  'overtime_number',
  'match_checksum',
] as const;

function basename(path: string): string {
  return path.replace(/\\/g, '/').split('/').pop() ?? path;
}

function detectDemoPrefix(fileNames: string[]): string | undefined {
  const demoFile = fileNames.find((name) => name.endsWith('_demo.csv') || name.endsWith('_demo.json'));
  if (!demoFile) {
    return undefined;
  }
  return demoFile.replace(/_demo\.(csv|json)$/i, '');
}

function getText(files: FileMap, prefix: string, suffix: string): string | undefined {
  return files.get(`${prefix}${suffix}`) ?? files.get(basename(`${prefix}${suffix}`));
}

function rowToObject(headers: readonly string[], row: string[]): Record<string, string> {
  const obj: Record<string, string> = {};
  for (let i = 0; i < headers.length; i++) {
    obj[headers[i]] = row[i] ?? '';
  }
  return obj;
}

function looksLikeHeader(row: string[]): boolean {
  const first = (row[0] ?? '').toLowerCase();
  return first === 'frame' || first === 'number' || first === 'checksum' || first === 'tick';
}

function parseDemoCsv(text: string): DemoInfo {
  const rows = parseCsv(text);
  if (rows.length === 0) {
    throw new Error('demo.csv 为空');
  }

  let row = rows[0];
  if (looksLikeHeader(row) && rows[1]) {
    row = rows[1];
  }

  // CSDA format=csdm positional columns (see insert-match.ts)
  return {
    checksum: row[0] ?? '',
    game: row[1] ?? 'CS2',
    name: row[2] ?? '',
    mapName: row[7] ?? '',
    tickCount: toNumber(row[10]),
    tickrate: toNumber(row[11], 64),
    duration: toNumber(row[13]),
  };
}

function parseRoundsCsv(text: string): RoundInfo[] {
  const rows = parseCsv(text);
  if (rows.length === 0) {
    return [];
  }

  let start = 0;
  if (looksLikeHeader(rows[0])) {
    start = 1;
  }

  const rounds: RoundInfo[] = [];
  for (let i = start; i < rows.length; i++) {
    const obj = rowToObject(ROUND_COLUMNS, rows[i]);
    rounds.push({
      number: toNumber(obj.number),
      startTick: toNumber(obj.start_tick),
      freezeTimeEndTick: toNumber(obj.freeze_time_end_tick),
      endTick: toNumber(obj.end_tick),
      endOfficiallyTick: toNumber(obj.end_officially_tick),
      teamAName: obj.team_a_name ?? '',
      teamBName: obj.team_b_name ?? '',
      teamAScore: toNumber(obj.team_a_score),
      teamBScore: toNumber(obj.team_b_score),
      teamASide: toNumber(obj.team_a_side),
      teamBSide: toNumber(obj.team_b_side),
      winnerName: obj.winner_name ?? '',
    });
  }
  return rounds.sort((a, b) => a.number - b.number);
}

function parsePositionsCsv(text: string): Map<number, Map<number, PlayerPosition[]>> {
  const rows = parseCsv(text);
  const byRound = new Map<number, Map<number, PlayerPosition[]>>();
  if (rows.length === 0) {
    return byRound;
  }

  let start = 0;
  let headers: readonly string[] = POSITION_COLUMNS;
  if (looksLikeHeader(rows[0])) {
    headers = rows[0].map((h) => h.trim().toLowerCase());
    start = 1;
  }

  // Classic CSDA csv may include an extra pitch column after yaw.
  const hasPitch = headers.includes('pitch');
  const indexOf = (name: string, fallback: number) => {
    const idx = headers.indexOf(name);
    return idx >= 0 ? idx : fallback;
  };

  for (let i = start; i < rows.length; i++) {
    const row = rows[i];
    // When headerless csdm: pitch is absent, columns match POSITION_COLUMNS.
    // When headerful csv with pitch: shift steam_id etc. — use header names when present.
    const get = (name: string, fallbackIndex: number) => {
      if (start === 1) {
        return row[indexOf(name, fallbackIndex)] ?? '';
      }
      // headerless: ignore pitch layout; csdm has no pitch
      void hasPitch;
      return row[fallbackIndex] ?? '';
    };

    const roundNumber = toNumber(get('round_number', 30));
    const tick = toNumber(get('tick', 1));
    const position: PlayerPosition = {
      frame: toNumber(get('frame', 0)),
      tick,
      isAlive: toBool(get('is_alive', 2)),
      x: toNumber(get('x', 3)),
      y: toNumber(get('y', 4)),
      z: toNumber(get('z', 5)),
      yaw: toNumber(get('yaw', 6)),
      flashDurationRemaining: toNumber(get('flash_duration_remaining', 7)),
      side: toNumber(get('side', 8)),
      money: toNumber(get('money', 9)),
      health: toNumber(get('health', 10)),
      armor: toNumber(get('armor', 11)),
      hasHelmet: toBool(get('has_helmet', 12)),
      hasBomb: toBool(get('has_bomb', 13)),
      hasDefuseKit: toBool(get('has_defuse_kit', 14)),
      isDucking: toBool(get('is_ducking', 15)),
      isAirborne: toBool(get('is_airborne', 16)),
      isScoping: toBool(get('is_scoping', 17)),
      isDefusing: toBool(get('is_defusing', 18)),
      isPlanting: toBool(get('is_planting', 19)),
      isGrabbingHostage: toBool(get('is_grabbing_hostage', 20)),
      activeWeaponName: get('active_weapon_name', 21),
      playerSteamId: get('player_steam_id', 28),
      playerName: get('player_name', 29),
      roundNumber,
    };

    let byTick = byRound.get(roundNumber);
    if (!byTick) {
      byTick = new Map();
      byRound.set(roundNumber, byTick);
    }
    const list = byTick.get(tick);
    if (list) {
      list.push(position);
    } else {
      byTick.set(tick, [position]);
    }
  }

  return byRound;
}

function parseKillsCsv(text: string): Map<number, KillInfo[]> {
  const rows = parseCsv(text);
  const byRound = new Map<number, KillInfo[]>();
  if (rows.length === 0) {
    return byRound;
  }

  let start = 0;
  if (looksLikeHeader(rows[0])) {
    start = 1;
  }

  for (let i = start; i < rows.length; i++) {
    const row = rows[i];
    // csdm kill columns: frame,tick,round_number,killer_name,...,victim_x=25? see insert-match
    // killer_name=3, victim_name=7, weapon=15, is_headshot=17, victim_x=28, victim_y=29, victim_z=30
    const kill: KillInfo = {
      tick: toNumber(row[1]),
      roundNumber: toNumber(row[2]),
      killerName: row[3] ?? '',
      victimName: row[7] ?? '',
      weaponName: row[15] ?? '',
      isHeadshot: toBool(row[17]),
      victimX: toNumber(row[28]),
      victimY: toNumber(row[29]),
      victimZ: toNumber(row[30]),
    };
    const list = byRound.get(kill.roundNumber);
    if (list) {
      list.push(kill);
    } else {
      byRound.set(kill.roundNumber, [kill]);
    }
  }
  return byRound;
}

function parseJsonExport(text: string, sourceLabel: string): MatchBundle {
  const data = JSON.parse(text) as Record<string, unknown>;
  const demo: DemoInfo = {
    checksum: String(data.checksum ?? data.Checksum ?? ''),
    game: String(data.game ?? data.Game ?? 'CS2'),
    name: String(data.name ?? data.Name ?? sourceLabel),
    mapName: String(data.mapName ?? data.MapName ?? data.map_name ?? ''),
    tickCount: Number(data.tickCount ?? data.TickCount ?? 0),
    tickrate: Number(data.tickrate ?? data.tickRate ?? data.TickRate ?? 64),
    duration: Number(data.duration ?? data.Duration ?? 0),
  };

  const roundsRaw = (data.rounds ?? data.Rounds ?? []) as Array<Record<string, unknown>>;
  const rounds: RoundInfo[] = roundsRaw.map((r) => ({
    number: Number(r.number ?? r.Number ?? 0),
    startTick: Number(r.startTick ?? r.StartTick ?? 0),
    freezeTimeEndTick: Number(r.freezeTimeEndTick ?? r.FreezeTimeEndTick ?? 0),
    endTick: Number(r.endTick ?? r.EndTick ?? 0),
    endOfficiallyTick: Number(r.endOfficiallyTick ?? r.EndOfficiallyTick ?? r.endTick ?? 0),
    teamAName: String(r.teamAName ?? r.TeamAName ?? ''),
    teamBName: String(r.teamBName ?? r.TeamBName ?? ''),
    teamAScore: Number(r.teamAScore ?? r.TeamAScore ?? 0),
    teamBScore: Number(r.teamBScore ?? r.TeamBScore ?? 0),
    teamASide: Number(r.teamASide ?? r.TeamASide ?? 0),
    teamBSide: Number(r.teamBSide ?? r.TeamBSide ?? 0),
    winnerName: String(r.winnerName ?? r.WinnerName ?? ''),
  }));

  const positionsRaw = (data.playerPositions ?? data.PlayerPositions ?? data.positions ?? []) as Array<
    Record<string, unknown>
  >;
  const positionsByRound = new Map<number, Map<number, PlayerPosition[]>>();
  for (const p of positionsRaw) {
    const position: PlayerPosition = {
      frame: Number(p.frame ?? p.Frame ?? 0),
      tick: Number(p.tick ?? p.Tick ?? 0),
      isAlive: Boolean(p.isAlive ?? p.IsAlive ?? p.is_alive ?? true),
      x: Number(p.x ?? p.X ?? 0),
      y: Number(p.y ?? p.Y ?? 0),
      z: Number(p.z ?? p.Z ?? 0),
      yaw: Number(p.yaw ?? p.Yaw ?? 0),
      flashDurationRemaining: Number(p.flashDurationRemaining ?? p.FlashDurationRemaining ?? 0),
      side: Number(p.side ?? p.Side ?? 0),
      money: Number(p.money ?? p.Money ?? 0),
      health: Number(p.health ?? p.Health ?? 100),
      armor: Number(p.armor ?? p.Armor ?? 0),
      hasHelmet: Boolean(p.hasHelmet ?? p.HasHelmet ?? false),
      hasBomb: Boolean(p.hasBomb ?? p.HasBomb ?? false),
      hasDefuseKit: Boolean(p.hasDefuseKit ?? p.HasDefuseKit ?? false),
      isDucking: Boolean(p.isDucking ?? p.IsDucking ?? false),
      isAirborne: Boolean(p.isAirborne ?? p.IsAirborne ?? false),
      isScoping: Boolean(p.isScoping ?? p.IsScoping ?? false),
      isDefusing: Boolean(p.isDefusing ?? p.IsDefusing ?? false),
      isPlanting: Boolean(p.isPlanting ?? p.IsPlanting ?? false),
      isGrabbingHostage: Boolean(p.isGrabbingHostage ?? p.IsGrabbingHostage ?? false),
      activeWeaponName: String(p.activeWeaponName ?? p.ActiveWeaponName ?? ''),
      playerSteamId: String(p.playerSteamId ?? p.PlayerSteamId ?? p.steamId ?? ''),
      playerName: String(p.playerName ?? p.PlayerName ?? p.name ?? ''),
      roundNumber: Number(p.roundNumber ?? p.RoundNumber ?? 0),
    };
    let byTick = positionsByRound.get(position.roundNumber);
    if (!byTick) {
      byTick = new Map();
      positionsByRound.set(position.roundNumber, byTick);
    }
    const list = byTick.get(position.tick);
    if (list) {
      list.push(position);
    } else {
      byTick.set(position.tick, [position]);
    }
  }

  const killsRaw = (data.kills ?? data.Kills ?? []) as Array<Record<string, unknown>>;
  const killsByRound = new Map<number, KillInfo[]>();
  for (const k of killsRaw) {
    const kill: KillInfo = {
      tick: Number(k.tick ?? k.Tick ?? 0),
      roundNumber: Number(k.roundNumber ?? k.RoundNumber ?? 0),
      killerName: String(k.killerName ?? k.KillerName ?? ''),
      victimName: String(k.victimName ?? k.VictimName ?? ''),
      weaponName: String(k.weaponName ?? k.WeaponName ?? ''),
      isHeadshot: Boolean(k.isHeadshot ?? k.IsHeadshot ?? false),
      victimX: Number(k.victimX ?? k.VictimX ?? 0),
      victimY: Number(k.victimY ?? k.VictimY ?? 0),
      victimZ: Number(k.victimZ ?? k.VictimZ ?? 0),
    };
    const list = killsByRound.get(kill.roundNumber);
    if (list) {
      list.push(kill);
    } else {
      killsByRound.set(kill.roundNumber, [kill]);
    }
  }

  return { demo, rounds, positionsByRound, killsByRound, sourceLabel };
}

export async function parseCsdaFiles(files: FileMap, sourceLabel: string): Promise<MatchBundle> {
  const names = [...files.keys()];

  const jsonName = names.find((n) => n.toLowerCase().endsWith('.json') && !n.includes('_'));
  const singleJson = names.length === 1 && names[0].toLowerCase().endsWith('.json') ? names[0] : jsonName;
  if (singleJson && files.has(singleJson) && !names.some((n) => n.endsWith('_demo.csv'))) {
    return parseJsonExport(files.get(singleJson)!, sourceLabel);
  }

  const prefix = detectDemoPrefix(names);
  if (!prefix) {
    throw new Error('未找到 *_demo.csv。请确认选择的是 CSDA 导出目录（如 F:\\csda\\out）。');
  }

  const demoText = getText(files, prefix, '_demo.csv');
  const positionsText = getText(files, prefix, '_positions.csv');
  if (!demoText) {
    throw new Error(`缺少 ${prefix}_demo.csv`);
  }
  if (!positionsText) {
    throw new Error(`缺少 ${prefix}_positions.csv（导出时需加 -positions）`);
  }

  const demo = parseDemoCsv(demoText);
  const roundsText = getText(files, prefix, '_rounds.csv');
  const rounds = roundsText ? parseRoundsCsv(roundsText) : synthesizeRoundsFromPositions(parsePositionsCsv(positionsText));
  const positionsByRound = parsePositionsCsv(positionsText);
  const killsText = getText(files, prefix, '_kills.csv');
  const killsByRound = killsText ? parseKillsCsv(killsText) : new Map();

  if (positionsByRound.size === 0) {
    throw new Error('positions.csv 没有数据。请用 csda -positions 重新导出。');
  }

  return {
    demo,
    rounds: rounds.length > 0 ? rounds : synthesizeRoundsFromPositions(positionsByRound),
    positionsByRound,
    killsByRound,
    sourceLabel: `${sourceLabel} / ${prefix}`,
  };
}

function synthesizeRoundsFromPositions(positionsByRound: Map<number, Map<number, PlayerPosition[]>>): RoundInfo[] {
  return [...positionsByRound.keys()]
    .sort((a, b) => a - b)
    .map((number) => {
      const ticks = [...(positionsByRound.get(number)?.keys() ?? [])].sort((a, b) => a - b);
      const startTick = ticks[0] ?? 0;
      const endTick = ticks[ticks.length - 1] ?? startTick;
      return {
        number,
        startTick,
        freezeTimeEndTick: startTick,
        endTick,
        endOfficiallyTick: endTick,
        teamAName: 'Team A',
        teamBName: 'Team B',
        teamAScore: 0,
        teamBScore: 0,
        teamASide: 3,
        teamBSide: 2,
        winnerName: '',
      };
    });
}

type DirectoryHandleLike = {
  entries: () => AsyncIterableIterator<[string, { kind: string; getFile?: () => Promise<File> }]>;
};

export async function filesFromDirectoryHandle(handle: DirectoryHandleLike): Promise<FileMap> {
  const files: FileMap = new Map();
  for await (const [name, entry] of handle.entries()) {
    if (entry.kind !== 'file' || !entry.getFile) {
      continue;
    }
    if (!/\.(csv|json)$/i.test(name)) {
      continue;
    }
    const file = await entry.getFile();
    files.set(name, await file.text());
  }
  return files;
}

export async function filesFromFileList(list: FileList | File[]): Promise<FileMap> {
  const files: FileMap = new Map();
  for (const file of list) {
    if (!/\.(csv|json)$/i.test(file.name)) {
      continue;
    }
    files.set(basename(file.name), await file.text());
  }
  return files;
}

export async function filesFromUrls(urls: Record<string, string>): Promise<FileMap> {
  const files: FileMap = new Map();
  await Promise.all(
    Object.entries(urls).map(async ([name, url]) => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`无法加载 ${url}`);
      }
      files.set(name, await response.text());
    }),
  );
  return files;
}
