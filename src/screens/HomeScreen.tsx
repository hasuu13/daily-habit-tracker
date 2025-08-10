import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import {
  View,
  Text,
  Button,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Alert,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Swipeable } from 'react-native-gesture-handler';
import CalendarView from '../components/CalendarView';
import { useThemeColors, useTheme } from '../hooks/useThemeColors';
import * as Haptics from 'expo-haptics';

// Debounce utility
const debounce = <F extends (...args: any[]) => any>(func: F, wait: number) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<F>): void => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

// Navigation types
type RootStackParamList = {
  Home: undefined;
  AddHabit: undefined;
  MonthlyStats: undefined;
};

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;
type HomeScreenRouteProp = RouteProp<RootStackParamList, 'Home'>;

interface Props {
  navigation: HomeScreenNavigationProp;
  route: HomeScreenRouteProp;
}

interface Habit {
  id: string;
  name: string;
  completions: { [date: string]: boolean };
  reminderTime?: string;
}

const HomeScreen = ({ navigation }: Props) => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [fadeAnim] = useState(new Animated.Value(1));
  const [isTransitioning, setIsTransitioning] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  const colors = useThemeColors();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadHabits);
    return unsubscribe;
  }, [navigation]);

  const loadHabits = async () => {
    try {
      const savedHabits = await AsyncStorage.getItem('@habits');
      if (savedHabits) {
        const parsed = JSON.parse(savedHabits);
        const migrated = parsed.map((habit: any) => ({
          ...habit,
          completions:
            habit.completions ||
            (habit.completed
              ? { [new Date().toISOString().split('T')[0]]: true }
              : {}),
        }));
        setHabits(migrated);
      } else {
        setHabits([
          { id: '1', name: 'Drink Water', completions: {} },
          { id: '2', name: 'Read Book', completions: {} },
          { id: '3', name: 'Exercise', completions: {} },
        ]);
      }
    } catch (e) {
      console.error('Failed to load habits', e);
    }
  };

  const toggleHabit = async (id: string) => {
    const updatedHabits = habits.map((habit) => {
      if (habit.id === id) {
        return {
          ...habit,
          completions: {
            ...habit.completions,
            [today]: !habit.completions[today],
          },
        };
      }
      return habit;
    });
    setHabits(updatedHabits);
    await AsyncStorage.setItem('@habits', JSON.stringify(updatedHabits));
  };

  const deleteHabit = async (id: string) => {
    Alert.alert('Delete Habit', 'Are you sure you want to delete this habit?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          const updatedHabits = habits.filter((habit) => habit.id !== id);
          setHabits(updatedHabits);
          await AsyncStorage.setItem('@habits', JSON.stringify(updatedHabits));
        },
        style: 'destructive',
      },
    ]);
  };

  const calculateProgress = () => {
    if (habits.length === 0) return 0;
    const completedToday = habits.filter((h) => h.completions?.[today]).length;
    return Math.round((completedToday / habits.length) * 100);
  };

  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
    id: string
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <TouchableOpacity onPress={() => deleteHabit(id)}>
        <Animated.View style={[styles.deleteBox, { transform: [{ scale }] }]}>
          <Text style={styles.deleteText}>Delete</Text>
        </Animated.View>
      </TouchableOpacity>
    );
  };

  const handleThemeToggle = useCallback(() => {
    if (isTransitioning) return;

    setIsTransitioning(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      toggleTheme();
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start(() => setIsTransitioning(false));
    });
  }, [isTransitioning, fadeAnim, toggleTheme]);

  const debouncedThemeToggle = useMemo(
    () => debounce(handleThemeToggle, 300),
    [handleThemeToggle]
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      padding: 20,
      backgroundColor: colors.background,
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 20,
      color: colors.text,
    },
    progressContainer: {
      height: 20,
      backgroundColor: colors.card,
      borderRadius: 10,
      marginBottom: 20,
      flexDirection: 'row',
      alignItems: 'center',
    },
    progressBar: {
      height: '100%',
      backgroundColor: colors.primary,
      borderRadius: 10,
    },
    progressText: {
      position: 'absolute',
      alignSelf: 'center',
      color: colors.text,
    },
    habitItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 15,
      marginBottom: 10,
      backgroundColor: colors.card,
      borderRadius: 8,
    },
    habitName: {
      fontSize: 18,
      color: colors.text,
    },
    toggleButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    completedButton: {
      backgroundColor: colors.success,
    },
    incompleteButton: {
      backgroundColor: colors.error,
    },
    buttonText: {
      color: 'white',
      fontSize: 18,
    },
    deleteBox: {
      backgroundColor: 'red',
      justifyContent: 'center',
      alignItems: 'center',
      width: 80,
      height: '80%',
      marginTop: 10,
      borderRadius: 8,
    },
    deleteText: {
      color: 'white',
      fontWeight: 'bold',
    },
  });

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <TouchableOpacity
        onPress={debouncedThemeToggle}
        activeOpacity={0.6}
        hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
        style={{
          position: 'absolute',
          right: 20,
          top: 20,
          padding: 12,
          backgroundColor: colors.card,
          borderRadius: 24,
          elevation: 2,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        }}
      >
        <Text style={{ color: colors.primary, fontSize: 22, includeFontPadding: false }}>
          {theme === 'light' ? '🌙' : '☀️'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.title}>Today's Habits</Text>
      <CalendarView habits={habits} />
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${calculateProgress()}%` }]} />
        <Text style={styles.progressText}>{calculateProgress()}%</Text>
      </View>

      <FlatList
        data={habits}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const completedToday = item.completions?.[today] ?? false;
          return (
            <Swipeable
              renderRightActions={(progress, dragX) =>
                renderRightActions(progress, dragX, item.id)
              }
              rightThreshold={40}
            >
              <View style={styles.habitItem}>
                <Text style={styles.habitName}>{item.name}</Text>
                <TouchableOpacity
                  style={[
                    styles.toggleButton,
                    completedToday ? styles.completedButton : styles.incompleteButton,
                  ]}
                  onPress={() => toggleHabit(item.id)}
                >
                  <Text style={styles.buttonText}>{completedToday ? '✓' : '✗'}</Text>
                </TouchableOpacity>
              </View>
            </Swipeable>
          );
        }}
      />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
        <Button
          title="Add New Habit"
          onPress={() => navigation.navigate('AddHabit')}
          color={colors.primary}
        />
        <Button
          title="View Stats"
          onPress={() => navigation.navigate('MonthlyStats')}
          color={colors.primary}
        />
      </View>
    </Animated.View>
  );
};

export default HomeScreen;
