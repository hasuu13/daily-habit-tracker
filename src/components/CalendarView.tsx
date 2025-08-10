import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// ✅ Define Habit type here
interface Habit {
  id: string;
  name: string;
  completions: {
    [date: string]: boolean;
  };
}

interface CalendarViewProps {
  habits: Habit[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ habits }) => {
  const getPastWeekDates = () => {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      dates.push(date.toISOString().split('T')[0]); // YYYY-MM-DD
    }
    return dates;
  };

  const weekDates = getPastWeekDates();

  const getDayCompletion = (date: string) => {
    const dayHabits = habits.filter(habit => habit.completions[date] !== undefined);
    if (dayHabits.length === 0) return 0;
    const completed = dayHabits.filter(habit => habit.completions[date]).length;
    return Math.round((completed / dayHabits.length) * 100);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Weekly Progress</Text>
      <View style={styles.weekContainer}>
        {weekDates.map(date => (
          <View key={date} style={styles.dayContainer}>
            <Text style={styles.dayText}>
              {new Date(date).toLocaleDateString('en-US', { weekday: 'narrow' })}
            </Text>
            <View style={styles.progressBarBackground}>
              <View
                style={[
                  styles.progressBarFill,
                  { height: `${getDayCompletion(date)}%` },
                ]}
              />
            </View>
            <Text style={styles.dateText}>{new Date(date).getDate()}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  weekContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayContainer: {
    alignItems: 'center',
    width: '14%',
  },
  dayText: {
    fontSize: 12,
    color: '#666',
  },
  dateText: {
    fontSize: 14,
    marginTop: 5,
  },
  progressBarBackground: {
    height: 50,
    width: 10,
    backgroundColor: '#e0e0e0',
    borderRadius: 5,
    marginVertical: 5,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  progressBarFill: {
    width: '100%',
    backgroundColor: '#4CAF50',
  },
});

export default CalendarView;
