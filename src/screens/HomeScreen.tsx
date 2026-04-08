import React from 'react';
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import type {TabParamList} from '../types';
import {Calendar, Play, Trophy, TrendingUp} from 'lucide-react-native';
import {useAuth} from '../context/AuthContext';

type HomeNavProp = BottomTabNavigationProp<TabParamList, 'Home'>;

export default function HomeScreen() {
  const navigation = useNavigation<HomeNavProp>();
  const {profile, getWeeklyStats} = useAuth();
  const stats = getWeeklyStats();

  if (!profile) {return null;}

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Welcome Card */}
      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeTitle}>Welcome back, {profile.firstName}!</Text>
        <Text style={styles.welcomeSubtitle}>Ready to stay active today?</Text>
        <View style={styles.goalBox}>
          <View style={styles.goalTextContainer}>
            <Text style={styles.goalLabel}>Today's Goal</Text>
            <Text style={styles.goalValue}>{profile.dailyGoalMinutes} minutes of exercise</Text>
          </View>
          <Calendar size={40} color="#2563EB" />
        </View>
      </View>

      {/* Quick Actions */}
      <TouchableOpacity
        style={[styles.actionCard, styles.blueCard]}
        onPress={() => navigation.navigate('MyProgram')}
        activeOpacity={0.8}>
        <View style={styles.actionIconBox}>
          <Play size={28} color="#FFFFFF" />
        </View>
        <View style={styles.actionText}>
          <Text style={styles.actionTitle}>Start Today's Program</Text>
          <Text style={styles.actionSubtitle}>Your personalized exercises</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.actionCard, styles.greenCard]}
        onPress={() => navigation.navigate('ExerciseLibrary')}
        activeOpacity={0.8}>
        <View style={[styles.actionIconBox, styles.greenIconBox]}>
          <Trophy size={28} color="#FFFFFF" />
        </View>
        <View style={styles.actionText}>
          <Text style={styles.actionTitle}>Browse Exercises</Text>
          <Text style={styles.actionSubtitle}>
            Explore all available workouts
          </Text>
        </View>
      </TouchableOpacity>

      {/* Progress Section */}
      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <TrendingUp size={32} color="#22C55E" />
          <Text style={styles.progressTitle}>Your Progress This Week</Text>
        </View>
        <View style={styles.statsRow}>
          <View style={[styles.statBox, styles.statGreen]}>
            <Text style={[styles.statNumber, {color: '#16A34A'}]}>{stats.daysActive}</Text>
            <Text style={styles.statLabel}>Days active</Text>
          </View>
          <View style={[styles.statBox, styles.statBlue]}>
            <Text style={[styles.statNumber, {color: '#2563EB'}]}>{stats.exercisesDone}</Text>
            <Text style={styles.statLabel}>Exercises done</Text>
          </View>
          <View style={[styles.statBox, styles.statPurple]}>
            <Text style={[styles.statNumber, {color: '#7C3AED'}]}>{stats.minutesTotal}</Text>
            <Text style={styles.statLabel}>Minutes total</Text>
          </View>
        </View>
        {stats.exercisesDone === 0 && (
          <Text style={styles.emptyStats}>
            No exercises completed yet this week. Let's get started!
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  welcomeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    borderWidth: 3,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  welcomeTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 20,
    color: '#6B7280',
    marginBottom: 20,
  },
  goalBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#BFDBFE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  goalTextContainer: {
    flex: 1,
  },
  goalLabel: {
    fontSize: 18,
    color: '#6B7280',
    marginBottom: 4,
  },
  goalValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    marginBottom: 16,
    borderWidth: 3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  blueCard: {
    borderColor: '#93C5FD',
  },
  greenCard: {
    borderColor: '#86EFAC',
  },
  actionIconBox: {
    backgroundColor: '#3B82F6',
    borderRadius: 16,
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greenIconBox: {
    backgroundColor: '#22C55E',
  },
  actionText: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 18,
    color: '#6B7280',
  },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    borderWidth: 3,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  progressTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
  },
  statGreen: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  statBlue: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  statPurple: {
    backgroundColor: '#FAF5FF',
    borderColor: '#E9D5FF',
  },
  statNumber: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: '#4B5563',
    textAlign: 'center',
  },
  emptyStats: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 24,
  },
});
