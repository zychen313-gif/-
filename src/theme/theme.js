import { MD3LightTheme as DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#7C4DFF',
    secondary: '#03DAC6',
    background: '#F8F9FE',
    surface: '#FFFFFF',
    text: '#1A1A1A',
    error: '#B00020',
    expense: '#FF5252',
    income: '#4CAF50',
    card: '#FFFFFF',
    accent: '#FFD700',
  },
  roundness: 16, // 更大的圆角体现现代感
};
