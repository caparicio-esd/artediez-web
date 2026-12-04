import * as migration_20261204_160257_initial from './20261204_160257_initial';

export const migrations = [
  {
    up: migration_20261204_160257_initial.up,
    down: migration_20261204_160257_initial.down,
    name: '20261204_160257_initial'
  },
];
