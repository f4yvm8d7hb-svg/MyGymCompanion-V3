import type { ThemeFamily, ThemeShade } from '../types';

type Rgb = readonly [number, number, number];

export type ThemeTokenName =
  | '--background-primary'
  | '--background-secondary'
  | '--surface-primary'
  | '--surface-secondary'
  | '--surface-elevated'
  | '--text-primary'
  | '--text-secondary'
  | '--text-muted'
  | '--accent-primary'
  | '--accent-secondary'
  | '--muscle-current'
  | '--muscle-completed'
  | '--muscle-future'
  | '--success'
  | '--warning'
  | '--danger'
  | '--border-subtle'
  | '--shadow-soft';

export type ThemeTokens = Record<ThemeTokenName, string>;

export type ThemeFamilyDefinition = {
  id: ThemeFamily;
  name: string;
  description: string;
  preview: string[];
};

export type ThemeShadeDefinition = {
  id: ThemeShade;
  name: string;
  description: string;
};

type ThemeFamilyCore = ThemeFamilyDefinition & {
  dark: Rgb;
  mid: Rgb;
  light: Rgb;
  accent: Rgb;
  accentSecondary: Rgb;
  completed: Rgb;
  success: Rgb;
  warning: Rgb;
  danger: Rgb;
};

type ShadeProfile = ThemeShadeDefinition & {
  isLight: boolean;
  depth: number;
  glow: number;
};

export type ThemeDefinition = {
  id: `${ThemeFamily}-${ThemeShade}`;
  family: ThemeFamily;
  shade: ThemeShade;
  name: string;
  description: string;
  preview: string[];
  tokens: ThemeTokens;
};

export const familyDefinitions: ThemeFamilyCore[] = [
  {
    id: 'champagne',
    name: 'Champagne Graphite',
    description: 'Warm graphite surfaces with a soft champagne accent.',
    preview: ['#0b0b0c', '#24211d', '#d6c08d', '#8f7e58'],
    dark: [14, 13, 12],
    mid: [54, 49, 41],
    light: [235, 226, 210],
    accent: [214, 192, 141],
    accentSecondary: [156, 138, 97],
    completed: [147, 132, 92],
    success: [180, 196, 154],
    warning: [214, 178, 106],
    danger: [216, 140, 130]
  },
  {
    id: 'olive',
    name: 'Soft Olive',
    description: 'Deep olive contrast with calm botanical highlights.',
    preview: ['#0c100c', '#1d2919', '#a9b887', '#6f7e58'],
    dark: [12, 16, 12],
    mid: [45, 59, 39],
    light: [223, 229, 211],
    accent: [169, 184, 135],
    accentSecondary: [117, 136, 98],
    completed: [111, 126, 88],
    success: [184, 198, 157],
    warning: [194, 170, 114],
    danger: [209, 144, 132]
  },
  {
    id: 'forest',
    name: 'Forest Slate',
    description: 'Charcoal forest surfaces with muted mineral green.',
    preview: ['#08100f', '#162923', '#8fb8a4', '#527d6a'],
    dark: [8, 16, 15],
    mid: [34, 59, 51],
    light: [211, 226, 219],
    accent: [143, 184, 164],
    accentSecondary: [82, 125, 106],
    completed: [91, 136, 116],
    success: [158, 201, 174],
    warning: [207, 177, 112],
    danger: [205, 130, 128]
  },
  {
    id: 'blue',
    name: 'Atlantic Blue',
    description: 'Quiet deep blue with a refined training accent.',
    preview: ['#081019', '#14273a', '#91b8d9', '#4e7fa8'],
    dark: [8, 16, 25],
    mid: [30, 54, 79],
    light: [214, 226, 237],
    accent: [145, 184, 217],
    accentSecondary: [78, 127, 168],
    completed: [86, 129, 165],
    success: [159, 194, 171],
    warning: [209, 177, 110],
    danger: [210, 136, 142]
  },
  {
    id: 'lavender',
    name: 'Lavender Smoke',
    description: 'Smoked charcoal with muted lavender and silver tones.',
    preview: ['#100e15', '#292333', '#b8a9d9', '#7e729c'],
    dark: [16, 14, 21],
    mid: [58, 52, 72],
    light: [228, 221, 236],
    accent: [184, 169, 217],
    accentSecondary: [126, 114, 156],
    completed: [126, 114, 156],
    success: [183, 192, 166],
    warning: [201, 171, 120],
    danger: [212, 146, 161]
  },
  {
    id: 'cocoa',
    name: 'Cocoa Bronze',
    description: 'Soft cocoa depth with aged bronze highlights.',
    preview: ['#130d0b', '#30211b', '#c7a173', '#8d6644'],
    dark: [19, 13, 11],
    mid: [72, 48, 37],
    light: [233, 221, 211],
    accent: [199, 161, 115],
    accentSecondary: [141, 102, 68],
    completed: [145, 106, 72],
    success: [177, 194, 153],
    warning: [216, 175, 98],
    danger: [218, 133, 124]
  },
  {
    id: 'graphite',
    name: 'Graphite Steel',
    description: 'Neutral graphite with cool steel accents.',
    preview: ['#090a0c', '#20242b', '#b2bfcb', '#737f8d'],
    dark: [9, 10, 12],
    mid: [43, 48, 57],
    light: [225, 229, 233],
    accent: [178, 191, 203],
    accentSecondary: [115, 127, 141],
    completed: [122, 132, 145],
    success: [174, 196, 170],
    warning: [205, 176, 118],
    danger: [207, 139, 136]
  },
  {
    id: 'pearl',
    name: 'Monochrome Pearl',
    description: 'Clean monochrome surfaces with pearlescent contrast.',
    preview: ['#09090a', '#232426', '#f2f0e8', '#a7a6a0'],
    dark: [9, 9, 10],
    mid: [56, 56, 58],
    light: [242, 240, 232],
    accent: [242, 240, 232],
    accentSecondary: [167, 166, 160],
    completed: [167, 166, 160],
    success: [201, 200, 191],
    warning: [198, 182, 140],
    danger: [209, 155, 148]
  }
];

export const shadeDefinitions: ShadeProfile[] = [
  {
    id: 'dark',
    name: 'Dark',
    description: 'Maximum depth for late training sessions.',
    isLight: false,
    depth: 0.18,
    glow: 0.32
  },
  {
    id: 'deep',
    name: 'Deep',
    description: 'Dark surfaces with a little more detail.',
    isLight: false,
    depth: 0.28,
    glow: 0.28
  },
  {
    id: 'balanced',
    name: 'Balanced',
    description: 'Default contrast for everyday use.',
    isLight: false,
    depth: 0.38,
    glow: 0.24
  },
  {
    id: 'light',
    name: 'Light',
    description: 'A calm lighter treatment with the same palette character.',
    isLight: true,
    depth: 0.78,
    glow: 0.16
  }
];

export const defaultThemeFamily: ThemeFamily = 'champagne';
export const defaultThemeShade: ThemeShade = 'balanced';

const legacyPaletteMap: Record<string, { family: ThemeFamily; shade: ThemeShade }> = {
  champagneGraphite: { family: 'champagne', shade: 'balanced' },
  softOlive: { family: 'olive', shade: 'balanced' },
  lavenderSmoke: { family: 'lavender', shade: 'balanced' },
  monochromePearl: { family: 'pearl', shade: 'balanced' }
};

export const themeDefinitions: ThemeDefinition[] = familyDefinitions.flatMap((family) =>
  shadeDefinitions.map((shade) => {
    const tokens = buildThemeTokens(family, shade);

    return {
      id: `${family.id}-${shade.id}`,
      family: family.id,
      shade: shade.id,
      name: `${family.name} ${shade.name}`,
      description: `${family.description} ${shade.description}`,
      preview: [
        tokens['--background-primary'],
        tokens['--surface-elevated'],
        tokens['--accent-primary'],
        tokens['--accent-secondary']
      ],
      tokens
    };
  })
);

export function normalizeThemeFamily(value: unknown): ThemeFamily {
  return familyDefinitions.some((family) => family.id === value) ? (value as ThemeFamily) : defaultThemeFamily;
}

export function normalizeThemeShade(value: unknown): ThemeShade {
  return shadeDefinitions.some((shade) => shade.id === value) ? (value as ThemeShade) : defaultThemeShade;
}

export function migrateLegacyPalette(value: unknown) {
  return typeof value === 'string' ? legacyPaletteMap[value] : undefined;
}

export function getThemeDefinition(family: unknown, shade: unknown): ThemeDefinition {
  const normalizedFamily = normalizeThemeFamily(family);
  const normalizedShade = normalizeThemeShade(shade);

  return (
    themeDefinitions.find((theme) => theme.family === normalizedFamily && theme.shade === normalizedShade) ??
    themeDefinitions[0]
  );
}

export function getThemeCssVariables(family: unknown, shade: unknown) {
  return getThemeDefinition(family, shade).tokens;
}

function buildThemeTokens(family: ThemeFamilyCore, shade: ShadeProfile): ThemeTokens {
  if (shade.isLight) {
    return {
      '--background-primary': hex(mix([250, 249, 246], family.light, 0.42)),
      '--background-secondary': hex(mix([238, 236, 230], family.light, 0.5)),
      '--surface-primary': rgba(mix([255, 255, 255], family.light, 0.48), 0.82),
      '--surface-secondary': rgba(mix([248, 247, 243], family.light, 0.58), 0.7),
      '--surface-elevated': rgba(mix([239, 236, 229], family.light, 0.74), 0.92),
      '--text-primary': hex(mix([15, 15, 16], family.dark, 0.35)),
      '--text-secondary': hex(mix([75, 72, 68], family.mid, 0.24)),
      '--text-muted': hex(mix([119, 114, 106], family.mid, 0.22)),
      '--accent-primary': hex(mix(family.accent, family.mid, 0.2)),
      '--accent-secondary': hex(mix(family.accentSecondary, family.dark, 0.12)),
      '--muscle-current': rgba(mix(family.accent, family.mid, 0.15), 0.76),
      '--muscle-completed': rgba(family.completed, 0.74),
      '--muscle-future': rgba(mix([171, 168, 160], family.mid, 0.28), 0.24),
      '--success': hex(mix(family.success, family.mid, 0.12)),
      '--warning': hex(mix(family.warning, family.mid, 0.1)),
      '--danger': hex(mix(family.danger, family.mid, 0.12)),
      '--border-subtle': 'rgba(20, 20, 22, 0.12)',
      '--shadow-soft': '0 22px 70px rgba(26, 24, 22, 0.16)'
    };
  }

  const base = mix([4, 5, 6], family.dark, shade.depth);
  const secondary = mix([14, 15, 17], family.mid, shade.depth);
  const surface = mix([22, 22, 24], family.mid, shade.depth);
  const elevated = mix([42, 42, 45], family.mid, shade.depth);

  return {
    '--background-primary': hex(base),
    '--background-secondary': hex(secondary),
    '--surface-primary': rgba(surface, 0.82 + shade.depth * 0.1),
    '--surface-secondary': rgba(mix(surface, elevated, 0.42), 0.64),
    '--surface-elevated': rgba(elevated, 0.78),
    '--text-primary': hex(mix([255, 252, 246], family.light, 0.08)),
    '--text-secondary': hex(mix([204, 198, 188], family.light, 0.12)),
    '--text-muted': hex(mix([143, 137, 128], family.mid, 0.16)),
    '--accent-primary': hex(family.accent),
    '--accent-secondary': hex(family.accentSecondary),
    '--muscle-current': rgba(family.accent, 0.64 + shade.glow),
    '--muscle-completed': rgba(family.completed, 0.76 + shade.glow * 0.25),
    '--muscle-future': rgba(mix([118, 113, 106], family.mid, 0.24), 0.22),
    '--success': hex(family.success),
    '--warning': hex(family.warning),
    '--danger': hex(family.danger),
    '--border-subtle': 'rgba(255, 255, 255, 0.12)',
    '--shadow-soft': '0 22px 70px rgba(0, 0, 0, 0.36)'
  };
}

function mix(first: Rgb, second: Rgb, amount: number): Rgb {
  return [
    Math.round(first[0] + (second[0] - first[0]) * amount),
    Math.round(first[1] + (second[1] - first[1]) * amount),
    Math.round(first[2] + (second[2] - first[2]) * amount)
  ];
}

function hex(rgb: Rgb) {
  return `#${rgb.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

function rgba(rgb: Rgb, alpha: number) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(2)})`;
}
