import * as migration_20261212_111421_initial from './20261212_111421_initial';
import * as migration_20261214_230208_fase3 from './20261214_230208_fase3';
import * as migration_20261214_232333_fase4 from './20261214_232333_fase4';
import * as migration_20261221_013510_media_object_key from './20261221_013510_media_object_key';

export const migrations = [
  {
    up: migration_20261212_111421_initial.up,
    down: migration_20261212_111421_initial.down,
    name: '20261212_111421_initial',
  },
  {
    up: migration_20261214_230208_fase3.up,
    down: migration_20261214_230208_fase3.down,
    name: '20261214_230208_fase3',
  },
  {
    up: migration_20261214_232333_fase4.up,
    down: migration_20261214_232333_fase4.down,
    name: '20261214_232333_fase4',
  },
  {
    up: migration_20261221_013510_media_object_key.up,
    down: migration_20261221_013510_media_object_key.down,
    name: '20261221_013510_media_object_key'
  },
];
