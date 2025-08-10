import 'react-native-gesture-handler'; // MUST be at the top
import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  NavigationContainer,
  DefaultTheme as NavigationDefaultTheme,
  DarkTheme as NavigationDarkTheme,
  Theme,
} from '@react-navigation/native';
import AppNavigator from './src/navigation/AppNavigator';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { lightColors, darkColors } from './src/theme/colors';

const ThemedNavigationContainer = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const navigationTheme: Theme = {
    ...(isDark ? NavigationDarkTheme : NavigationDefaultTheme),
    colors: {
      ...(isDark ? NavigationDarkTheme.colors : NavigationDefaultTheme.colors),
      primary: isDark ? darkColors.primary : lightColors.primary,
      background: isDark ? darkColors.background : lightColors.background,
      card: isDark ? darkColors.card : lightColors.card,
      text: isDark ? darkColors.text : lightColors.text,
      border: isDark ? darkColors.border : lightColors.border,
      notification: isDark ? darkColors.primary : lightColors.primary,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <AppNavigator />
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <ThemedNavigationContainer />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
