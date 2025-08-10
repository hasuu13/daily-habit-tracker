import { useTheme } from '../theme/ThemeContext';

// ✅ Simple and clean: directly return colors from context
export const useThemeColors = () => {
  const { colors } = useTheme();
  return colors;
};

// ✅ Optional: re-export useTheme if you're using it elsewhere
export { useTheme };
