import { Theme, useTheme } from '@mui/material';

export const LIGHT_EDITORIAL = {
  bg: '#FBF9F5',
  surface: '#FFFDF9',
  card: '#FFFFFF',
  parchment: '#F5EFE6',
  parchmentHover: '#EFE6D8',
  border: '#D5BDA7',
  borderSoft: '#E6DDD0',
  heading: '#3F2B12',
  ink: '#231F1A',
  muted: '#5C5248',
  mutedAlt: '#5D4933',
  mutedBody: '#4A3B2C',
  teal: '#0097A7',
  tealText: '#006978',
  tealHover: '#007C8A',
  gold: '#FBC02D',
  goldHover: '#D9A404',
  goldText: '#D9A404',
  espresso: '#3F2B12',
  espressoBorder: '#5A3E1B',
  espressoText: '#FBF9F5',
  espressoMuted: '#D5BDA7',
  successSoft: '#F4FBF6',
  warningSoft: '#FFFBF2',
  chipNeutralBg: '#E6DDD0',
  infoSoftBg: '#E0F7FA',
  infoSoftText: '#006978',
  shadowCard: '0 6px 22px rgba(63, 43, 18, 0.08)',
  shadowHeroCard: '0 22px 48px rgba(27, 22, 16, 0.42)',
} as const;

export const DARK_EDITORIAL = {
  bg: '#1B1610',
  surface: '#241D15',
  card: '#261F17',
  parchment: '#2F261C',
  parchmentHover: '#3A2F23',
  border: '#4D3E2E',
  borderSoft: '#3B2F23',
  heading: '#FBF9F5',
  ink: '#F5EFE6',
  muted: '#D5BDA7',
  mutedAlt: '#D5BDA7',
  mutedBody: '#D5BDA7',
  teal: '#26C6DA',
  tealText: '#4DD0E1',
  tealHover: '#80DEEA',
  gold: '#FBC02D',
  goldHover: '#D9A404',
  goldText: '#FBC02D',
  espresso: '#2A1D0D',
  espressoBorder: '#4D3E2E',
  espressoText: '#FBF9F5',
  espressoMuted: '#D5BDA7',
  successSoft: 'rgba(46, 125, 50, 0.16)',
  warningSoft: 'rgba(251, 192, 45, 0.12)',
  chipNeutralBg: '#3B2F23',
  infoSoftBg: 'rgba(38, 198, 218, 0.16)',
  infoSoftText: '#80DEEA',
  shadowCard: '0 6px 22px rgba(0, 0, 0, 0.35)',
  shadowHeroCard: '0 22px 48px rgba(0, 0, 0, 0.55)',
} as const;

export interface EditorialPalette {
  bg: string;
  surface: string;
  card: string;
  parchment: string;
  parchmentHover: string;
  border: string;
  borderSoft: string;
  heading: string;
  ink: string;
  muted: string;
  mutedAlt: string;
  mutedBody: string;
  teal: string;
  tealText: string;
  tealHover: string;
  gold: string;
  goldHover: string;
  goldText: string;
  espresso: string;
  espressoBorder: string;
  espressoText: string;
  espressoMuted: string;
  successSoft: string;
  warningSoft: string;
  chipNeutralBg: string;
  infoSoftBg: string;
  infoSoftText: string;
  shadowCard: string;
  shadowHeroCard: string;
}

export function getEditorialPalette(theme: Theme): EditorialPalette {
  return theme.palette.mode === 'dark' ? DARK_EDITORIAL : LIGHT_EDITORIAL;
}

export function useEditorialPalette(): EditorialPalette {
  const theme = useTheme();
  return getEditorialPalette(theme);
}
