import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  useColorScheme,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RouteProp } from '@react-navigation/native';
import { Calendar } from 'react-native-calendars';
import { useThemeColors, useTheme } from '../hooks/useThemeColors';

type RootStackParamList = {
  Home: undefined;
  AddHabit: undefined;
  MonthlyStats: undefined;
};

type MonthlyStatsScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'MonthlyStats'
>;

interface Props {
  navigation: MonthlyStatsScreenNavigationProp;
  route: RouteProp<RootStackParamList, 'MonthlyStats'>;
}

interface Habit {
  id: string;
  name: string;
  completions: { [date: string]: boolean };
}

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function MonthlyStatsScreen({ navigation }: Props) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const colors = useThemeColors();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const loadData = async () => {
      const savedHabits = await AsyncStorage.getItem('@habits');
      if (savedHabits) setHabits(JSON.parse(savedHabits));
    };
    loadData();
  }, []);

  const getMarkedDates = () => {
    const marked: {
      [date: string]: { selected: boolean; selectedColor: string };
    } = {};
    habits.forEach((habit) => {
      Object.keys(habit.completions).forEach((date) => {
        if (habit.completions[date]) {
          marked[date] = {
            selected: true,
            selectedColor: colors.primary,
          };
        }
      });
    });
    return marked;
  };

  const getDayHabits = (date: string) => {
    return habits.filter((habit) => habit.completions[date]);
  };

  const completionRate = () => {
    const daysInMonth = new Date(
      new Date(selectedDate).getFullYear(),
      new Date(selectedDate).getMonth() + 1,
      0
    ).getDate();

    let completedDays = 0;
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(
        new Date(selectedDate).getFullYear(),
        new Date(selectedDate).getMonth(),
        i
      )
        .toISOString()
        .split('T')[0];

      const dayHabits = getDayHabits(date);
      if (dayHabits.length > 0) completedDays++;
    }

    return Math.round((completedDays / daysInMonth) * 100);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* 🌗 Theme Toggle */}
      <TouchableOpacity
        onPress={toggleTheme}
        style={{ position: 'absolute', top: 20, right: 20 }}
      >
        <Text style={{ fontSize: 20 }}>{theme === 'light' ? '🌙' : '☀️'}</Text>
      </TouchableOpacity>

      <Text style={[styles.title, { color: colors.text }]}>Monthly Statistics</Text>

      <Calendar
        current={selectedDate}
        markedDates={getMarkedDates()}
        onDayPress={(day) => setSelectedDate(day.dateString)}
        theme={{
          backgroundColor: colors.background,
          calendarBackground: colors.card,
          textSectionTitleColor: colors.text,
          selectedDayBackgroundColor: colors.primary,
          selectedDayTextColor: '#fff',
          todayTextColor: colors.primary,
          dayTextColor: colors.text,
          textDisabledColor: colors.border,
          arrowColor: colors.primary,
          monthTextColor: colors.text,
        }}
        style={[
          styles.calendar,
          {
            backgroundColor: colors.card,
          },
        ]}
      />

      <View
        style={[
          styles.statsContainer,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.statsTitle, { color: colors.text }]}>
          {new Date(selectedDate).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric',
          })}
        </Text>
        <View style={styles.statRow}>
          <Text style={{ color: colors.text }}>Completion Rate:</Text>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {completionRate()}%
          </Text>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Habits on {selectedDate}:
        </Text>
        {getDayHabits(selectedDate).length > 0 ? (
          getDayHabits(selectedDate).map((habit) => (
            <View key={habit.id} style={styles.habitItem}>
              <Text style={{ color: colors.text }}>{habit.name}</Text>
              <Text style={[styles.completedText, { color: colors.primary }]}>
                ✓ Completed
              </Text>
            </View>
          ))
        ) : (
          <Text style={[styles.noDataText, { color: colors.border }]}>
            No habits recorded
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  calendar: {
    marginBottom: 20,
    borderRadius: 10,
    elevation: 3,
  },
  statsContainer: {
    borderRadius: 10,
    padding: 15,
    borderWidth: 1,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statValue: {
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 10,
  },
  habitItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  completedText: {
    fontWeight: 'bold',
  },
  noDataText: {
    fontStyle: 'italic',
  },
});
