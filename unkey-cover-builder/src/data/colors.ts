export interface ColorPreset {
  id: string;
  name: string;
  overlay: string;
  accent: string;
  accentDark: string;
}

export const colorPresets: ColorPreset[] = [
  {
    id: "blue",
    name: "Blue",
    overlay: "#298aff",
    accent: "#3a5aff",
    accentDark: "#2d46c5",
  },
  {
    id: "orange",
    name: "Orange",
    overlay: "#eb7e1d",
    accent: "#eb7e1d",
    accentDark: "#c06818",
  },
  {
    id: "yellow-green",
    name: "Yellow Green",
    overlay: "#d5e733",
    accent: "#d5e733",
    accentDark: "#a8b829",
  },
];

export function getColor(id: string): ColorPreset {
  return colorPresets.find((c) => c.id === id) ?? colorPresets[0];
}
