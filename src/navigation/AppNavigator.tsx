import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';

import HomeScreen from '../screens/HomeScreen';
import MyProgramScreen from '../screens/MyProgramScreen';
import ExerciseLibraryScreen from '../screens/ExerciseLibraryScreen';
import ExerciseDetailScreen from '../screens/ExerciseDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';

import type {RootStackParamList, TabParamList} from '../types';

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function TabIcon({label, focused}: {label: string; focused: boolean}) {
  const icons: Record<string, string> = {
    Home: 'home',
    MyProgram: 'play',
    ExerciseLibrary: 'library',
    Profile: 'person',
  };
  return (
    <Ionicons
      name={icons[label]}
      size={focused ? 28 : 24}
      color={focused ? '#2563EB' : '#9CA3AF'}
    />
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        tabBarIcon: ({focused}) => (
          <TabIcon label={route.name} focused={focused} />
        ),
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          height: 80,
          paddingBottom: 12,
          paddingTop: 8,
          borderTopWidth: 2,
          borderTopColor: '#E5E7EB',
        },
        tabBarLabelStyle: {
          fontSize: 14,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: '#2563EB',
        },
        headerTitleStyle: {
          color: '#FFFFFF',
          fontSize: 24,
          fontWeight: 'bold',
        },
        headerTintColor: '#FFFFFF',
      })}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{title: 'SeniorFit', tabBarLabel: 'Home'}}
      />
      <Tab.Screen
        name="MyProgram"
        component={MyProgramScreen}
        options={{title: 'My Program', tabBarLabel: 'My Program'}}
      />
      <Tab.Screen
        name="ExerciseLibrary"
        component={ExerciseLibraryScreen}
        options={{title: 'Exercise Library', tabBarLabel: 'Exercises'}}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{title: 'My Profile', tabBarLabel: 'Profile'}}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="ExerciseDetail"
          component={ExerciseDetailScreen}
          options={{
            title: 'Exercise',
            headerStyle: {backgroundColor: '#2563EB'},
            headerTitleStyle: {color: '#FFFFFF', fontSize: 22},
            headerTintColor: '#FFFFFF',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
