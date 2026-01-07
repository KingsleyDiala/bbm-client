// TypeScript types for color presets
export interface ColorShades {
  lighter: string;
  light: string;
  default: string;
  dark: string;
}

export interface ColorPreset {
  name: string;
  translationKey: string;
  colors: ColorShades;
}

// Legacy presets for backward compatibility (not used in UI anymore)
export const presetLight: ColorShades = {
  lighter: '#f1f1f1',
  light: '#666666',
  default: '#111111',
  dark: '#000000',
};

export const presetDark: ColorShades = {
  lighter: '#222222',
  light: '#929292',
  default: '#f1f1f1',
  dark: '#ffffff',
};

// defaults from global css line 38
export const DEFAULT_PRESET_COLORS: ColorShades = {
  lighter: '#d7e3fe',
  light: '#608efb',
  default: '#3872fa',
  dark: '#1d58d8',
};

export const DEFAULT_PRESET_COLOR_NAME = 'Blue';

// Color presets based on Tailwind CSS color palette
export const COLOR_PRESETS: ColorPreset[] = [
  // Blues
  {
    name: DEFAULT_PRESET_COLOR_NAME,
    translationKey: 'blue',
    colors: DEFAULT_PRESET_COLORS,
  },
  {
    name: 'Sky',
    translationKey: 'sky',
    colors: {
      lighter: '#e0f2fe', // Sky 100
      light: '#7dd3fc', // Sky 300
      default: '#0284c7', // Sky 600
      dark: '#075985', // Sky 800
    },
  },
  {
    name: 'Cyan',
    translationKey: 'cyan',
    colors: {
      lighter: '#cffafe', // Cyan 100
      light: '#67e8f9', // Cyan 300
      default: '#0891b2', // Cyan 600
      dark: '#155e75', // Cyan 800
    },
  },
  {
    name: 'Navy',
    translationKey: 'navy',
    colors: {
      lighter: '#dbeafe', // Blue 100
      light: '#60a5fa', // Blue 400
      default: '#1e40af', // Blue 800
      dark: '#1e3a8a', // Blue 900
    },
  },
  {
    name: 'Indigo',
    translationKey: 'indigo',
    colors: {
      lighter: '#e0e7ff', // Indigo 100
      light: '#a5b4fc', // Indigo 300
      default: '#4f46e5', // Indigo 600
      dark: '#3730a3', // Indigo 800
    },
  },
  // Purples
  {
    name: 'Violet',
    translationKey: 'violet',
    colors: {
      lighter: '#ede9fe', // Violet 100
      light: '#c4b5fd', // Violet 300
      default: '#7c3aed', // Violet 600
      dark: '#5b21b6', // Violet 800
    },
  },
  {
    name: 'Purple',
    translationKey: 'purple',
    colors: {
      lighter: '#f3e8ff', // Purple 100
      light: '#d8b4fe', // Purple 300
      default: '#9333ea', // Purple 600
      dark: '#6b21a8', // Purple 800
    },
  },
  {
    name: 'Fuchsia',
    translationKey: 'fuchsia',
    colors: {
      lighter: '#fae8ff', // Fuchsia 100
      light: '#f0abfc', // Fuchsia 300
      default: '#c026d3', // Fuchsia 600
      dark: '#86198f', // Fuchsia 800
    },
  },
  // Pinks
  {
    name: 'Pink',
    translationKey: 'pink',
    colors: {
      lighter: '#fce7f3', // Pink 100
      light: '#f9a8d4', // Pink 300
      default: '#db2777', // Pink 600
      dark: '#9d174d', // Pink 800
    },
  },
  {
    name: 'Rose',
    translationKey: 'rose',
    colors: {
      lighter: '#ffe4e6', // Rose 100
      light: '#fda4af', // Rose 300
      default: '#e11d48', // Rose 600
      dark: '#9f1239', // Rose 800
    },
  },
  {
    name: 'Coral',
    translationKey: 'coral',
    colors: {
      lighter: '#fff1f0', // Custom
      light: '#ffa39e', // Custom
      default: '#f5222d', // Ant Design Red
      dark: '#cf1322', // Ant Design Red Dark
    },
  },
  // Reds
  {
    name: 'Red',
    translationKey: 'red',
    colors: {
      lighter: '#fee2e2', // Red 100
      light: '#fca5a5', // Red 300
      default: '#dc2626', // Red 600
      dark: '#991b1b', // Red 800
    },
  },
  {
    name: 'Maroon',
    translationKey: 'maroon',
    colors: {
      lighter: '#fce4ec', // Custom
      light: '#c62828', // Material Red 800
      default: '#880e4f', // Material Pink 900
      dark: '#4a0e2a', // Custom Dark
    },
  },
  // Oranges
  {
    name: 'Orange',
    translationKey: 'orange',
    colors: {
      lighter: '#ffedd5', // Orange 100
      light: '#fdba74', // Orange 300
      default: '#ea580c', // Orange 600
      dark: '#9a3412', // Orange 800
    },
  },
  {
    name: 'Amber',
    translationKey: 'amber',
    colors: {
      lighter: '#fef3c7', // Amber 100
      light: '#fcd34d', // Amber 300
      default: '#d97706', // Amber 600
      dark: '#92400e', // Amber 800
    },
  },
  // Yellows
  {
    name: 'Yellow',
    translationKey: 'yellow',
    colors: {
      lighter: '#fef9c3', // Yellow 100
      light: '#fde047', // Yellow 300
      default: '#ca8a04', // Yellow 600
      dark: '#854d0e', // Yellow 800
    },
  },
  {
    name: 'Gold',
    translationKey: 'gold',
    colors: {
      lighter: '#fffbe6', // Ant Design Gold Light
      light: '#ffd666', // Ant Design Gold
      default: '#d48806', // Ant Design Gold Dark
      dark: '#ad6800', // Custom
    },
  },
  // Greens
  {
    name: 'Lime',
    translationKey: 'lime',
    colors: {
      lighter: '#ecfccb', // Lime 100
      light: '#bef264', // Lime 300
      default: '#65a30d', // Lime 600
      dark: '#3f6212', // Lime 800
    },
  },
  {
    name: 'Green',
    translationKey: 'green',
    colors: {
      lighter: '#dcfce7', // Green 100
      light: '#86efac', // Green 300
      default: '#16a34a', // Green 600
      dark: '#166534', // Green 800
    },
  },
  {
    name: 'Emerald',
    translationKey: 'emerald',
    colors: {
      lighter: '#d1fae5', // Emerald 100
      light: '#6ee7b7', // Emerald 300
      default: '#059669', // Emerald 600
      dark: '#065f46', // Emerald 800
    },
  },
  {
    name: 'Mint',
    translationKey: 'mint',
    colors: {
      lighter: '#e6fffb', // Ant Design Cyan Light
      light: '#87e8de', // Ant Design Cyan
      default: '#13c2c2', // Ant Design Cyan Default
      dark: '#006d75', // Ant Design Cyan Dark
    },
  },
  {
    name: 'Teal',
    translationKey: 'teal',
    colors: {
      lighter: '#ccfbf1', // Teal 100
      light: '#5eead4', // Teal 300
      default: '#0d9488', // Teal 600
      dark: '#115e59', // Teal 800
    },
  },
  {
    name: 'Olive',
    translationKey: 'olive',
    colors: {
      lighter: '#f6ffed', // Ant Design Green Light
      light: '#95de64', // Ant Design Green
      default: '#52c41a', // Ant Design Green Default
      dark: '#237804', // Ant Design Green Dark
    },
  },
  // Neutrals
  {
    name: 'Slate',
    translationKey: 'slate',
    colors: {
      lighter: '#f1f5f9', // Slate 100
      light: '#94a3b8', // Slate 400
      default: '#475569', // Slate 600
      dark: '#1e293b', // Slate 800
    },
  },
  {
    name: 'Gray',
    translationKey: 'gray',
    colors: {
      lighter: '#f3f4f6', // Gray 100
      light: '#9ca3af', // Gray 400
      default: '#4b5563', // Gray 600
      dark: '#1f2937', // Gray 800
    },
  },
  {
    name: 'Zinc',
    translationKey: 'zinc',
    colors: {
      lighter: '#f4f4f5', // Zinc 100
      light: '#a1a1aa', // Zinc 400
      default: '#52525b', // Zinc 600
      dark: '#27272a', // Zinc 800
    },
  },
  {
    name: 'Neutral',
    translationKey: 'neutral',
    colors: {
      lighter: '#f5f5f5', // Neutral 100
      light: '#a3a3a3', // Neutral 400
      default: '#525252', // Neutral 600
      dark: '#262626', // Neutral 800
    },
  },
  {
    name: 'Stone',
    translationKey: 'stone',
    colors: {
      lighter: '#f5f5f4', // Stone 100
      light: '#a8a29e', // Stone 400
      default: '#57534e', // Stone 600
      dark: '#292524', // Stone 800
    },
  },
];

// Hook to get presets (kept for backward compatibility)
export const usePresets = () => {
  return COLOR_PRESETS;
};
