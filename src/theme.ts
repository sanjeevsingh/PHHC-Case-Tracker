export const colors = {
  navy: '#0B2545',
  navyLight: '#133B6B',
  blue: '#1565C0',
  blueBright: '#1E78E0',
  blueSoft: '#EBF3FD',
  blueBorder: '#C6DCF7',
  gold: '#C6922C',
  goldSoft: '#FBF4E4',
  bg: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceAlt: '#F8FAFD',
  border: '#DCE4EE',
  borderStrong: '#C2CEDD',
  text: '#132238',
  textSecondary: '#4B5E78',
  textMuted: '#75869E',
  danger: '#C62828',
  dangerSoft: '#FDECEC',
  success: '#1B7A43',
  successSoft: '#E8F6EE',
  warning: '#B4690E',
  warningSoft: '#FEF4E5',
  purple: '#6A35B8',
  purpleSoft: '#F3ECFC',
  white: '#FFFFFF',
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const statusPalette: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  Pending: { bg: '#EBF3FD', text: '#1565C0', border: '#C6DCF7' },
  Listed: { bg: '#FEF4E5', text: '#B4690E', border: '#F5D6A1' },
  Stayed: { bg: '#F3ECFC', text: '#6A35B8', border: '#DCC8F5' },
  Reserved: { bg: '#FBF4E4', text: '#8C6214', border: '#EAD4A0' },
  Disposed: { bg: '#E8F6EE', text: '#1B7A43', border: '#B9E2C9' },
};
