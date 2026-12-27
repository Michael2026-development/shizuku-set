import * as THREE from 'three';

export const UNIT_PRICE = 260;

export const GLAZE_KEYS = ['shiro', 'koge', 'kuro'];

export const GLAZES = {
  shiro: {
    key: 'shiro',
    name: 'Shiro',
    jp: '白',
    hex: '#dcd6ca',
    color: new THREE.Color('#dcd6ca'),
    innerColor: new THREE.Color('#cfc7b8'),
    roughness: 0.62,
    metalness: 0.04,
    speckle: 0.22,
    note: 'Warm off-white. Soft shifts in tone and fine iron flecks of clay show through',
  },
  koge: {
    key: 'koge',
    name: 'Koge',
    jp: '焦',
    hex: '#7a3e1c',
    color: new THREE.Color('#7a3e1c'),
    innerColor: new THREE.Color('#5a2b11'),
    roughness: 0.34,
    metalness: 0.08,
    speckle: 0.14,
    note: 'Roasted amber-chestnut, deepening in the fluted ribs',
  },
  kuro: {
    key: 'kuro',
    name: 'Kuro',
    jp: '黒',
    hex: '#1e1d1b',
    color: new THREE.Color('#252422'),
    innerColor: new THREE.Color('#191816'),
    roughness: 0.48,
    metalness: 0.1,
    speckle: 0.08,
    note: 'Deep volcanic charcoal, with a soft satin stoneware finish',
  },
};

export const ORBIT_PARTS = [
  { name: 'SAJI', jp: '匙', sub: 'Walnut & brass scoop · 15 g' },
  { name: 'CARAFE', jp: 'サーバー', sub: '360 ml stoneware vessel' },
  { name: 'DORIPPĀ', jp: 'ドリッパー', sub: '16-rib ceramic cone' },
  { name: 'KOSHI', jp: '濾し', sub: 'Etched steel micro-filter' },
  { name: 'UKEZARA', jp: '受け皿', sub: 'Catch-tray lid' },
];
