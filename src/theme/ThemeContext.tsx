import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  lightColors,
  darkColors,
} from './colors';
import {
  Theme as NavigationTheme,
  ThemeProvider as NavigationThemeProvider,
} from '@react-navigation/native';

// Define allowed themes
type Theme = 'light' | 'dark';

// ✅ Correctly type ThemeContextType to allow both color types
interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  colors: typeof lightColors | typeof darkColors;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

// ✅ Add `notification` field required by React Navigation
const completeLightColors = {
  ...lightColors,
  notification: lightColors.primary,
};

const completeDarkColors = {
  ...darkColors,
  notification: darkColors.primary,
};

export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const [theme, setTheme] = useState<Theme>(() => {
    return Appearance.getColorScheme() || 'light';
  });

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('@theme');
        if (savedTheme === 'light' || savedTheme === 'dark') {
          setTheme(savedTheme);
        }
      } catch (error) {
        console.error('Failed to load theme:', error);
      }
    };

    loadTheme();
  }, []);

  const toggleTheme = async () => {
    const newTheme: Theme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    try {
      await AsyncStorage.setItem('@theme', newTheme);
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  };

  // ✅ Complete navigation theme with `fonts` to avoid TS error
  const navigationTheme: NavigationTheme = {
    dark: theme === 'dark',
    colors: theme === 'dark' ? completeDarkColors : completeLightColors,
    fonts: {
      regular: {
        fontFamily: '',
        fontWeight: 'normal',
      },
      medium: {
        fontFamily: '',
        fontWeight: '500',
      },
      bold: {
        fontFamily: '',
        fontWeight: 'bold',
      },
      heavy: {
        fontFamily: '',
        fontWeight: '800',
      },
    },
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        colors: theme === 'dark' ? darkColors : lightColors, // ✅ This line is your request
      }}
    >
      <NavigationThemeProvider value={navigationTheme}>
        {children}
      </NavigationThemeProvider>
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
