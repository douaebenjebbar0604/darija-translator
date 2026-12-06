import { useColorScheme } from 'react-native';

const light = {
  paper: '#F6F7F4', panel: '#FFFFFF', wash: '#E3EDF4', ink: '#142033', muted: '#5B6678',
  line: '#CBD5DF', cobalt: '#2146B5', onCobalt: '#FFFFFF', saffron: '#E0A100', danger: '#B3261E',
};
const dark = {
  paper: '#0F1722', panel: '#142033', wash: '#16253A', ink: '#E8EDF4', muted: '#9AA7BA',
  line: '#2A3A52', cobalt: '#7C9CFF', onCobalt: '#0F1722', saffron: '#F0B429', danger: '#FF8A80',
};

export function useTheme() {
  return useColorScheme() === 'dark' ? dark : light;
}