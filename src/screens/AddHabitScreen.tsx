import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useThemeColors, useTheme } from '../hooks/useThemeColors';

type RootStackParamList = {
  Home: undefined;
  AddHabit: undefined;
};

type AddHabitScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AddHabit'>;

interface Props {
  navigation: AddHabitScreenNavigationProp;
}

export default function AddHabitScreen({ navigation }: Props) {
  const [habitName, setHabitName] = useState('');
  const [reminderTime, setReminderTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);

  const colors = useThemeColors();
  const { theme, toggleTheme } = useTheme();

  const handleAddHabit = async () => {
    if (!habitName.trim()) {
      Alert.alert('Error', 'Please enter a habit name');
      return;
    }

    try {
      const savedHabits = await AsyncStorage.getItem('@habits');
      const habits = savedHabits ? JSON.parse(savedHabits) : [];

      const newHabit = {
        id: Date.now().toString(),
        name: habitName.trim(),
        completions: {},
        reminderTime: reminderTime.toISOString(),
      };

      await AsyncStorage.setItem('@habits', JSON.stringify([...habits, newHabit]));

      navigation.navigate('Home');
    } catch (error) {
      Alert.alert('Error', 'Failed to save habit');
      console.error(error);
    }
  };

  const handleTimeChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowTimePicker(false);
    if (selectedDate) {
      setReminderTime(selectedDate);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* 🌗 Toggle Theme */}
      <TouchableOpacity onPress={toggleTheme} style={{ position: 'absolute', top: 20, right: 20 }}>
        <Text style={{ fontSize: 20 }}>{theme === 'light' ? '🌙' : '☀️'}</Text>
      </TouchableOpacity>

      <Text style={[styles.title, { color: colors.text }]}>Add New Habit</Text>

      <TextInput
        style={[
          styles.input,
          { backgroundColor: colors.card, color: colors.text, borderColor: colors.border },
        ]}
        placeholder="Enter habit name (e.g., Meditate)"
        placeholderTextColor={colors.border}
        value={habitName}
        onChangeText={setHabitName}
        autoFocus
      />

      <View style={styles.reminderContainer}>
        <Text style={{ color: colors.text }}>Add Daily Reminder:</Text>
        <TouchableOpacity
          style={[styles.timeButton, { borderColor: colors.border }]}
          onPress={() => setShowTimePicker(true)}
        >
          <Text style={{ color: colors.text }}>
            {reminderTime.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </TouchableOpacity>

        {showTimePicker && (
          <DateTimePicker
            value={reminderTime}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleTimeChange}
          />
        )}
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Cancel" onPress={() => navigation.goBack()} color={colors.border} />
        <Button
          title="Save Habit"
          onPress={handleAddHabit}
          disabled={!habitName.trim()}
          color={colors.primary}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    marginBottom: 20,
    fontSize: 16,
  },
  reminderContainer: {
    marginBottom: 20,
  },
  timeButton: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    marginTop: 5,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
});
