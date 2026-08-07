export type MapMeta = {
  name: string;
  game: 'CSGO' | 'CS2';
  posX: number;
  posY: number;
  scale: number;
  thresholdZ: number;
};

export const MAPS: MapMeta[] = [
  { name: 'cs_assault', game: 'CSGO', posX: 4041.0, posY: 7838.0, scale: 4.6, thresholdZ: 0.0 },
  { name: 'cs_italy', game: 'CSGO', posX: -2647.0, posY: 2592.0, scale: 4.6, thresholdZ: 0.0 },
  { name: 'cs_militia', game: 'CSGO', posX: -1474.0, posY: 2296.0, scale: 4.5, thresholdZ: 25.0 },
  { name: 'cs_office', game: 'CSGO', posX: -1838.0, posY: 1858.0, scale: 4.1, thresholdZ: 0.0 },
  { name: 'de_ancient', game: 'CSGO', posX: -2953.0, posY: 2164.0, scale: 5.0, thresholdZ: 0.0 },
  { name: 'de_anubis', game: 'CSGO', posX: -2796.0, posY: 3328.0, scale: 5.22, thresholdZ: 0.0 },
  { name: 'de_aztec', game: 'CSGO', posX: -3200.0, posY: 2841.0, scale: 6.0, thresholdZ: 0.0 },
  { name: 'de_cache', game: 'CSGO', posX: -2000.0, posY: 3250.0, scale: 5.5, thresholdZ: 0.0 },
  { name: 'de_canals', game: 'CSGO', posX: -2496.0, posY: 1792.0, scale: 4.0, thresholdZ: 0.0 },
  { name: 'de_cbble', game: 'CSGO', posX: -3840.0, posY: 3072.0, scale: 6.0, thresholdZ: 0.0 },
  { name: 'de_dust', game: 'CSGO', posX: -2850.0, posY: 4073.0, scale: 6.0, thresholdZ: 0.0 },
  { name: 'de_dust2', game: 'CSGO', posX: -2476.0, posY: 3239.0, scale: 4.4, thresholdZ: 0.0 },
  { name: 'de_inferno', game: 'CSGO', posX: -2087.0, posY: 3870.0, scale: 4.9, thresholdZ: 0.0 },
  { name: 'de_mirage', game: 'CSGO', posX: -3230.0, posY: 1713.0, scale: 5.0, thresholdZ: 0.0 },
  { name: 'de_nuke', game: 'CSGO', posX: -3453.0, posY: 2887.0, scale: 7.0, thresholdZ: -495.0 },
  { name: 'de_overpass', game: 'CSGO', posX: -4831.0, posY: 1781.0, scale: 5.2, thresholdZ: 0.0 },
  { name: 'de_train', game: 'CSGO', posX: -2477.0, posY: 2392.0, scale: 4.7, thresholdZ: 0.0 },
  { name: 'de_vertigo', game: 'CSGO', posX: -3168.0, posY: 1762.0, scale: 4.0, thresholdZ: 11700.0 },
  { name: 'cs_alpine', game: 'CS2', posX: -2107.0, posY: 4687.0, scale: 6.5296063, thresholdZ: 0.0 },
  { name: 'cs_agency', game: 'CS2', posX: -2597.0, posY: 2079.0, scale: 4.1817436, thresholdZ: 0.0 },
  { name: 'cs_assault', game: 'CS2', posX: 4041.0, posY: 7838.0, scale: 4.6, thresholdZ: 0.0 },
  { name: 'cs_italy', game: 'CS2', posX: -2647.0, posY: 2592.0, scale: 4.6, thresholdZ: 0.0 },
  { name: 'cs_militia', game: 'CS2', posX: -1474.0, posY: 2296.0, scale: 4.5, thresholdZ: 25.0 },
  { name: 'cs_office', game: 'CS2', posX: -1838.0, posY: 1858.0, scale: 4.1, thresholdZ: 0.0 },
  { name: 'cs_shelter', game: 'CS2', posX: -3448.0, posY: 3805.0, scale: 3.311857, thresholdZ: 0.0 },
  { name: 'de_ancient', game: 'CS2', posX: -2953.0, posY: 2164.0, scale: 5.0, thresholdZ: 0.0 },
  { name: 'de_anubis', game: 'CS2', posX: -2796.0, posY: 3328.0, scale: 5.22, thresholdZ: 0.0 },
  { name: 'de_assembly', game: 'CS2', posX: 1628.0, posY: 4512.0, scale: 2.84, thresholdZ: 0.0 },
  { name: 'de_aztec', game: 'CS2', posX: -3200.0, posY: 2841.0, scale: 6.0, thresholdZ: 0.0 },
  { name: 'de_basalt', game: 'CS2', posX: -2345.0, posY: 2391.0, scale: 4.37, thresholdZ: 0.0 },
  { name: 'de_boulder', game: 'CS2', posX: -3273.0, posY: 2930.0, scale: 2.8491137, thresholdZ: 62.0 },
  { name: 'de_brewery', game: 'CS2', posX: -4122.0, posY: 4394.0, scale: 2.1820312, thresholdZ: 0.0 },
  { name: 'de_cache', game: 'CS2', posX: -2000.0, posY: 3250.0, scale: 5.5, thresholdZ: 0.0 },
  { name: 'de_canals', game: 'CS2', posX: -2496.0, posY: 1792.0, scale: 4.0, thresholdZ: 0.0 },
  { name: 'de_cbble', game: 'CS2', posX: -3840.0, posY: 3072.0, scale: 6.0, thresholdZ: 0.0 },
  { name: 'de_debris', game: 'CS2', posX: -3015.0, posY: 2919.0, scale: 1.9445695, thresholdZ: 0.0 },
  { name: 'de_dogtown', game: 'CS2', posX: -1741.0, posY: 3295.0, scale: 2.0323243, thresholdZ: 0.0 },
  { name: 'de_dust', game: 'CS2', posX: -2850.0, posY: 4073.0, scale: 6.0, thresholdZ: 0.0 },
  { name: 'de_dust2', game: 'CS2', posX: -2476.0, posY: 3239.0, scale: 4.4, thresholdZ: 0.0 },
  { name: 'de_edin', game: 'CS2', posX: -383.0, posY: 4420.0, scale: 4.803717, thresholdZ: 0.0 },
  { name: 'de_eldorado', game: 'CS2', posX: -3548.0, posY: 2571.0, scale: 2.0656068, thresholdZ: 0.0 },
  { name: 'de_fachwerk', game: 'CS2', posX: -2311.0, posY: 2874.0, scale: 2.5537856, thresholdZ: 0.0 },
  { name: 'de_golden', game: 'CS2', posX: -856.0, posY: 2399.0, scale: 4.506695, thresholdZ: 0.0 },
  { name: 'de_grail', game: 'CS2', posX: -4395.0, posY: 4203.0, scale: 2.1756864, thresholdZ: 0.0 },
  { name: 'de_inferno', game: 'CS2', posX: -2087.0, posY: 3870.0, scale: 4.9, thresholdZ: 0.0 },
  { name: 'de_jura', game: 'CS2', posX: -2126.0, posY: 2389.0, scale: 2.504188, thresholdZ: 0.0 },
  { name: 'de_memento', game: 'CS2', posX: -2111.0, posY: 2534.0, scale: 3.9720395, thresholdZ: 0.0 },
  { name: 'de_mills', game: 'CS2', posX: -4810.0, posY: -320.0, scale: 5.148437, thresholdZ: 0.0 },
  { name: 'de_mirage', game: 'CS2', posX: -3230.0, posY: 1713.0, scale: 5.0, thresholdZ: 0.0 },
  { name: 'de_nuke', game: 'CS2', posX: -3453.0, posY: 2887.0, scale: 7.0, thresholdZ: -495.0 },
  { name: 'de_overpass', game: 'CS2', posX: -4831.0, posY: 1781.0, scale: 5.2, thresholdZ: 0.0 },
  { name: 'de_palacio', game: 'CS2', posX: -2443.0, posY: 1896.0, scale: 3.8676212, thresholdZ: 0.0 },
  { name: 'de_palais', game: 'CS2', posX: -1353.0, posY: 2044.0, scale: 2.8003397, thresholdZ: 103.0 },
  { name: 'de_poseidon', game: 'CS2', posX: -1046.0, posY: 1166.0, scale: 3.0124886, thresholdZ: 0.0 },
  { name: 'de_rooftop', game: 'CS2', posX: -1847.0, posY: 2301.0, scale: 1.914732, thresholdZ: 0.0 },
  { name: 'de_sanctum', game: 'CS2', posX: -1846.0, posY: 674.0, scale: 3.658203, thresholdZ: 0.0 },
  { name: 'de_stronghold', game: 'CS2', posX: -2786.0, posY: 2598.0, scale: 2.9476247, thresholdZ: 0.0 },
  { name: 'de_thera', game: 'CS2', posX: -85.0, posY: 2261.0, scale: 4.846961, thresholdZ: -4.0 },
  { name: 'de_train', game: 'CS2', posX: -2308.0, posY: 2078.0, scale: 4.082077, thresholdZ: 0.0 },
  { name: 'de_vertigo', game: 'CS2', posX: -3168.0, posY: 1762.0, scale: 4.0, thresholdZ: 11700.0 },
  { name: 'de_warden', game: 'CS2', posX: -3150.0, posY: 2681.0, scale: 5.642361, thresholdZ: 0.0 },
  { name: 'de_whistle', game: 'CS2', posX: -1825.0, posY: 1104.0, scale: 2.8, thresholdZ: 0.0 },
];

export function findMapMeta(mapName: string, game: string): MapMeta | undefined {
  const normalizedGame = game.startsWith('CS2') ? 'CS2' : game.startsWith('CSGO') ? 'CSGO' : game;
  return (
    MAPS.find((map) => map.name === mapName && map.game === normalizedGame) ??
    MAPS.find((map) => map.name === mapName)
  );
}

