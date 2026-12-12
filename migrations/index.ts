import * as migration_20261212_111421_initial from './20261212_111421_initial';

export const migrations = [
  {
    up: migration_20261212_111421_initial.up,
    down: migration_20261212_111421_initial.down,
    name: '20261212_111421_initial'
  },
];
