import * as migration_20261212_111421_initial from './20261212_111421_initial';
import * as migration_20261214_230208_fase3 from './20261214_230208_fase3';

export const migrations = [
  {
    up: migration_20261212_111421_initial.up,
    down: migration_20261212_111421_initial.down,
    name: '20261212_111421_initial',
  },
  {
    up: migration_20261214_230208_fase3.up,
    down: migration_20261214_230208_fase3.down,
    name: '20261214_230208_fase3'
  },
];
