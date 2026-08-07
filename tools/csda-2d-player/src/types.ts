export type DemoInfo = {
  checksum: string;
  game: string;
  name: string;
  mapName: string;
  tickCount: number;
  tickrate: number;
  duration: number;
};

export type RoundInfo = {
  number: number;
  startTick: number;
  freezeTimeEndTick: number;
  endTick: number;
  endOfficiallyTick: number;
  teamAName: string;
  teamBName: string;
  teamAScore: number;
  teamBScore: number;
  teamASide: number;
  teamBSide: number;
  winnerName: string;
};

export type PlayerPosition = {
  frame: number;
  tick: number;
  isAlive: boolean;
  x: number;
  y: number;
  z: number;
  yaw: number;
  flashDurationRemaining: number;
  side: number;
  money: number;
  health: number;
  armor: number;
  hasHelmet: boolean;
  hasBomb: boolean;
  hasDefuseKit: boolean;
  isDucking: boolean;
  isAirborne: boolean;
  isScoping: boolean;
  isDefusing: boolean;
  isPlanting: boolean;
  isGrabbingHostage: boolean;
  activeWeaponName: string;
  playerSteamId: string;
  playerName: string;
  roundNumber: number;
};

export type KillInfo = {
  tick: number;
  roundNumber: number;
  killerName: string;
  victimName: string;
  victimX: number;
  victimY: number;
  victimZ: number;
  weaponName: string;
  isHeadshot: boolean;
};

export type MatchBundle = {
  demo: DemoInfo;
  rounds: RoundInfo[];
  /** Positions indexed by round -> tick -> positions at that tick */
  positionsByRound: Map<number, Map<number, PlayerPosition[]>>;
  killsByRound: Map<number, KillInfo[]>;
  sourceLabel: string;
};
