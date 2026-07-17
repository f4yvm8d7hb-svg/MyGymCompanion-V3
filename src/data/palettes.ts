import type { PaletteId } from '../types';

export type PaletteDefinition = {
  id: PaletteId;
  name: string;
  description: string;
  preview: string[];
};

export const paletteDefinitions: PaletteDefinition[] = [
  {
    id: 'champagneGraphite',
    name: 'Champagne Graphite',
    description: 'Warm graphite surfaces with a soft champagne accent.',
    preview: ['#111111', '#211f1b', '#d6c08d', '#8f7e58']
  },
  {
    id: 'softOlive',
    name: 'Soft Olive',
    description: 'Deep olive-black contrast with calm botanical highlights.',
    preview: ['#0d120d', '#1b2419', '#a9b887', '#6f7e58']
  },
  {
    id: 'lavenderSmoke',
    name: 'Lavender Smoke',
    description: 'Smoked charcoal with muted lavender and silver tones.',
    preview: ['#111016', '#24212c', '#b8a9d9', '#7e729c']
  },
  {
    id: 'monochromePearl',
    name: 'Monochrome Pearl',
    description: 'Clean monochrome surfaces with pearlescent contrast.',
    preview: ['#0b0b0c', '#202124', '#f2f0e8', '#a7a6a0']
  }
];

export const defaultPalette: PaletteId = 'champagneGraphite';

export function normalizePalette(value: unknown): PaletteId {
  return paletteDefinitions.some((palette) => palette.id === value) ? (value as PaletteId) : defaultPalette;
}
