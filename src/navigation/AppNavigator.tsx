import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import AddHabitScreen from '../screens/AddHabitScreen';
import MonthlyStatsScreen from '../screens/MonthlyStatsScreen'; // ✅ Import

// ✅ Define the type of route names and their parameters
export type RootStackParamList = {
  Home: undefined;
  AddHabit: undefined;
  MonthlyStats: undefined; // ✅ Added
};

// ✅ Use the type with createStackNavigator
const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ title: 'My Habits' }} 
      />
      <Stack.Screen 
        name="AddHabit" 
        component={AddHabitScreen} 
        options={{ title: 'Add New Habit' }} 
      />
      <Stack.Screen 
        name="MonthlyStats" 
        component={MonthlyStatsScreen} 
        options={{ title: 'Monthly Stats' }} 
      />
    </Stack.Navigator>
  );
}
