import React from 'react';
import {View, ActivityIndicator, StyleSheet} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {Home, Play, BookOpen, Clapperboard, User} from 'lucide-react-native';

import HomeScreen from '../screens/HomeScreen';
import MyProgramScreen from '../screens/MyProgramScreen';
import ExerciseLibraryScreen from '../screens/ExerciseLibraryScreen';
import ExerciseDetailScreen from '../screens/ExerciseDetailScreen';
import CategoryExercisesScreen from '../screens/CategoryExercisesScreen';
import TagExercisesScreen from '../screens/TagExercisesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import VideoLibraryScreen from '../screens/VideoLibraryScreen';
import VideoUploadScreen from '../screens/VideoUploadScreen';

import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import OnboardingScreen from '../screens/auth/OnboardingScreen';
import MedicalClearanceScreen from '../screens/auth/MedicalClearanceScreen';

import {useAuth} from '../context/AuthContext';
import type {RootStackParamList, TabParamList} from '../types';

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const TAB_ICONS: Record<string, React.ElementType> = {
  Home: Home,
  MyProgram: Play,
  ExerciseLibrary: BookOpen,
  VideoLibrary: Clapperboard,
  Profile: User,
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        tabBarIcon: ({focused, color, size}) => {
          const Icon = TAB_ICONS[route.name];
          return <Icon size={size} color={color} strokeWidth={focused ? 2.5 : 2} />;
        },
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
        name="VideoLibrary"
        component={VideoLibraryScreen}
        options={{title: 'Video Library', tabBarLabel: 'Video Library'}}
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
  const {account, profile, isLoading} = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  const isAuthenticated = !!account;
  const needsOnboarding = isAuthenticated && (!profile || !account.profileComplete);
  const needsMedicalClearance =
    isAuthenticated && account.profileComplete && profile?.medicalStatus === 'required';

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        {!isAuthenticated ? (
          // Auth screens
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        ) : needsOnboarding ? (
          // Onboarding
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : needsMedicalClearance ? (
          // Blocked until doctor clears them
          <Stack.Screen name="MedicalClearance" component={MedicalClearanceScreen} />
        ) : (
          // Main app
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen
              name="ExerciseDetail"
              component={ExerciseDetailScreen}
              options={{
                headerShown: true,
                title: 'Exercise',
                headerStyle: {backgroundColor: '#2563EB'},
                headerTitleStyle: {color: '#FFFFFF', fontSize: 22},
                headerTintColor: '#FFFFFF',
              }}
            />
            <Stack.Screen
              name="CategoryExercises"
              component={CategoryExercisesScreen}
              options={({route}) => ({
                headerShown: true,
                title: route.params.categoryName,
                headerStyle: {backgroundColor: '#2563EB'},
                headerTitleStyle: {color: '#FFFFFF', fontSize: 22},
                headerTintColor: '#FFFFFF',
              })}
            />
            <Stack.Screen
              name="TagExercises"
              component={TagExercisesScreen}
              options={({route}) => ({
                headerShown: true,
                title: `#${route.params.tag}`,
                headerStyle: {backgroundColor: '#0F766E'},
                headerTitleStyle: {color: '#FFFFFF', fontSize: 22},
                headerTintColor: '#FFFFFF',
              })}
            />
            <Stack.Screen
              name="VideoUpload"
              component={VideoUploadScreen}
              options={{
                headerShown: true,
                title: 'Video Upload',
                headerStyle: {backgroundColor: '#2563EB'},
                headerTitleStyle: {color: '#FFFFFF', fontSize: 22},
                headerTintColor: '#FFFFFF',
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
  },
});
