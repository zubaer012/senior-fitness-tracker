import React from 'react';
import {ScrollView, View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

const programDetails = [
  {label: 'Prescribed by:', value: 'Dr. Sarah Smith'},
  {label: 'Program Type:', value: 'Gentle Mobility & Strength'},
  {label: 'Duration:', value: '12 weeks (Week 3 of 12)'},
  {label: 'Frequency:', value: '5 days per week'},
];

const goals = [
  'Improve balance and prevent falls',
  'Increase leg and arm strength',
  'Maintain flexibility and mobility',
  'Build confidence in daily activities',
];

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const weekends = ['Saturday', 'Sunday'];

export default function ProfileScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={40} color="#2563EB" />
        </View>
        <View>
          <Text style={styles.profileName}>Margaret Johnson</Text>
          <Text style={styles.profileMeta}>Age: 72 • Member since 2024</Text>
        </View>
      </View>

      {/* Program Details */}
      <View style={[styles.card, styles.grayBorder]}>
        <View style={styles.cardHeader}>
          <Ionicons name="flag" size={28} color="#374151" />
          <Text style={styles.cardTitle}>Your Program Details</Text>
        </View>
        {programDetails.map((item, index) => (
          <View key={index} style={styles.detailRow}>
            <Text style={styles.detailLabel}>{item.label}</Text>
            <Text style={styles.detailValue}>{item.value}</Text>
          </View>
        ))}
      </View>

      {/* Goals */}
      <View style={[styles.card, styles.greenBorder]}>
        <View style={styles.cardHeader}>
          <Ionicons name="trophy" size={28} color="#16A34A" />
          <Text style={styles.cardTitle}>Your Goals</Text>
        </View>
        {goals.map((goal, index) => (
          <View key={index} style={styles.goalItem}>
            <View style={styles.goalRow}>
              <Ionicons name="checkmark-circle" size={20} color="#16A34A" />
              <Text style={styles.goalText}>{goal}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Schedule */}
      <View style={[styles.card, styles.purpleBorder]}>
        <View style={styles.cardHeader}>
          <Ionicons name="calendar" size={28} color="#7C3AED" />
          <Text style={styles.cardTitle}>Weekly Schedule</Text>
        </View>
        {weekdays.map(day => (
          <View key={day} style={styles.scheduleRow}>
            <Text style={styles.scheduleDay}>{day}</Text>
            <View style={styles.scheduleBadge}>
              <Text style={styles.scheduleBadgeText}>20 minutes</Text>
            </View>
          </View>
        ))}
        {weekends.map(day => (
          <View key={day} style={[styles.scheduleRow, styles.restRow]}>
            <Text style={styles.restDay}>{day}</Text>
            <Text style={styles.restText}>Rest Day</Text>
          </View>
        ))}
      </View>

      {/* Settings */}
      <TouchableOpacity style={styles.settingsButton} activeOpacity={0.8}>
        <View style={styles.settingsLeft}>
          <Ionicons name="settings" size={28} color="#374151" />
          <Text style={styles.settingsText}>Settings & Preferences</Text>
        </View>
        <Text style={styles.settingsChevron}>›</Text>
      </TouchableOpacity>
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
  profileHeader: {
    backgroundColor: '#2563EB',
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    borderWidth: 3,
    borderColor: '#1D4ED8',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  profileMeta: {
    fontSize: 18,
    color: '#BFDBFE',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  grayBorder: {borderColor: '#E5E7EB'},
  greenBorder: {borderColor: '#86EFAC'},
  purpleBorder: {borderColor: '#C4B5FD'},
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexWrap: 'wrap',
    gap: 8,
  },
  detailLabel: {
    fontSize: 18,
    color: '#6B7280',
  },
  detailValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    flexShrink: 1,
    textAlign: 'right',
  },
  goalItem: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  goalText: {
    fontSize: 18,
    color: '#1F2937',
    flex: 1,
  },
  scheduleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FAF5FF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: '#E9D5FF',
  },
  scheduleDay: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  scheduleBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  scheduleBadgeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7C3AED',
  },
  restRow: {
    backgroundColor: '#F3F4F6',
    borderColor: '#E5E7EB',
  },
  restDay: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#9CA3AF',
  },
  restText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  settingsButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 3,
    borderColor: '#D1D5DB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  settingsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  settingsIcon: {
    fontSize: 28,
  },
  settingsText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  settingsChevron: {
    fontSize: 32,
    color: '#9CA3AF',
  },
});
