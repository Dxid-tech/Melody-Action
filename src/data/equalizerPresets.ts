import { EqualizerPreset } from '../types/music';

export const EQUALIZER_FREQUENCIES = [60, 230, 910, 3600, 14000];
export const EQUALIZER_LABELS = ['60Hz', '230Hz', '910Hz', '3.6kHz', '14kHz'];

export const EQUALIZER_PRESETS: EqualizerPreset[] = [
  {
    name: 'Flat',
    bands: [0, 0, 0, 0, 0],
    bassBoost: 0,
    virtualizer: 0,
  },
  {
    name: 'Bass Boost',
    bands: [8, 5, 1, 0, 0],
    bassBoost: 75,
    virtualizer: 15,
  },
  {
    name: 'Treble Boost',
    bands: [-2, 0, 2, 6, 8],
    bassBoost: 0,
    virtualizer: 25,
  },
  {
    name: 'Rock',
    bands: [5, 3, -1, 4, 6],
    bassBoost: 40,
    virtualizer: 30,
  },
  {
    name: 'Pop',
    bands: [-1, 2, 5, 3, -2],
    bassBoost: 30,
    virtualizer: 20,
  },
  {
    name: 'Jazz',
    bands: [4, 2, 1, 3, 4],
    bassBoost: 20,
    virtualizer: 40,
  },
  {
    name: 'Electronic',
    bands: [6, 4, 0, 3, 5],
    bassBoost: 60,
    virtualizer: 50,
  },
  {
    name: 'Classical',
    bands: [5, 3, -2, 4, 5],
    bassBoost: 15,
    virtualizer: 60,
  },
  {
    name: 'Hip Hop',
    bands: [7, 6, 1, 2, 3],
    bassBoost: 80,
    virtualizer: 25,
  },
  {
    name: 'Vocal',
    bands: [-3, -1, 6, 5, 2],
    bassBoost: 0,
    virtualizer: 10,
  },
];
