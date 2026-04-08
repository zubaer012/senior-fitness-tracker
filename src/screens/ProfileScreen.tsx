import React, {useState} from 'react';
import {ScrollView, View, Text, TouchableOpacity, StyleSheet, TextInput} from 'react-native';
import {User, Flag, Trophy, CheckCircle2, Calendar, Settings, LogOut, Edit3, Check, X} from 'lucide-react-native';
import {useAuth} from '../context/AuthContext';
import {GOAL_OPTIONS} from '@shared/data/userDatabase';

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const weekends = ['Saturday', 'Sunday'];

export default function ProfileScreen() {
  const {profile, account, logout, updateProfile} = useAuth();
  const [editing, setEditing] = useState(false);
  const [editGoals, setEditGoals] = useState<string[]>([]);
  const [editGoalMinutes, setEditGoalMinutes] = useState('');

  if (!profile || !account) {return null;}

  function startEdit() {
    setEditGoals([...profile!.goals]);
    setEditGoalMinutes(String(profile!.dailyGoalMinutes));
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
  }

  async function saveEdit() {
    const mins = parseInt(editGoalMinutes, 10);
    if (!isNaN(mins) && mins >= 5 && mins <= 120) {
      await updateProfile({goals: editGoals, dailyGoalMinutes: mins});
    }
    setEditing(false);
  }

  function toggleGoal(g: string) {
    setEditGoals(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);
  }

  const programDetails = [
    {label: 'Prescribed by:', value: profile.prescribedBy},
    {label: 'Program Type:', value: profile.programType},
    {label: 'Fitness Level:', value: profile.fitnessLevel.charAt(0).toUpperCase() + profile.fitnessLevel.slice(1)},
    {label: 'Member since:', value: profile.memberSince},
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <User size={40} color="#2563EB" />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{profile.firstName} {profile.lastName}</Text>
          <Text style={styles.profileMeta}>Age: {profile.age} • Member since {profile.memberSince}</Text>
          <Text style={styles.profileEmail}>{account.email}</Text>
        </View>
      </View>

      {/* Program Details */}
      <View style={[styles.card, styles.grayBorder]}>
        <View style={styles.cardHeader}>
          <Flag size={28} color="#374151" />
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
          <Trophy size={28} color="#16A34A" />
          <Text style={styles.cardTitle}>Your Goals</Text>
          {!editing && (
            <TouchableOpacity onPress={startEdit} style={styles.editButton} activeOpacity={0.7}>
              <Edit3 size={20} color="#374151" />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>

        {editing ? (
          <>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Daily goal (minutes)</Text>
              <TextInput
                style={styles.input}
                value={editGoalMinutes}
                onChangeText={setEditGoalMinutes}
                keyboardType="number-pad"
              />
            </View>
            <Text style={styles.fieldLabel}>Goals:</Text>
            {GOAL_OPTIONS.map(g => (
              <TouchableOpacity
                key={g}
                style={[styles.goalEditRow, editGoals.includes(g) && styles.goalEditSelected]}
                onPress={() => toggleGoal(g)}
                activeOpacity={0.7}>
                {editGoals.includes(g) && <Check size={18} color="#16A34A" />}
                <Text style={[styles.goalEditText, editGoals.includes(g) && styles.goalEditSelectedText]}>
                  {g}
                </Text>
              </TouchableOpacity>
            ))}
            <View style={styles.editActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={cancelEdit} activeOpacity={0.7}>
                <X size={18} color="#374151" />
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={saveEdit} activeOpacity={0.8}>
                <Check size={18} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          profile.goals.map((goal, index) => (
            <View key={index} style={styles.goalItem}>
              <View style={styles.goalRow}>
                <CheckCircle2 size={20} color="#16A34A" />
                <Text style={styles.goalText}>{goal}</Text>
              </View>
            </View>
          ))
        )}
      </View>

      {/* Schedule */}
      <View style={[styles.card, styles.purpleBorder]}>
        <View style={styles.cardHeader}>
          <Calendar size={28} color="#7C3AED" />
          <Text style={styles.cardTitle}>Weekly Schedule</Text>
        </View>
        {weekdays.map(day => (
          <View key={day} style={styles.scheduleRow}>
            <Text style={styles.scheduleDay}>{day}</Text>
            <View style={styles.scheduleBadge}>
              <Text style={styles.scheduleBadgeText}>{profile.dailyGoalMinutes} minutes</Text>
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
          <Settings size={28} color="#374151" />
          <Text style={styles.settingsText}>Settings & Preferences</Text>
        </View>
        <Text style={styles.settingsChevron}>›</Text>
      </TouchableOpacity>

      {/* Logout */}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={logout}
        activeOpacity={0.8}>
        <LogOut size={24} color="#DC2626" />
        <Text style={styles.logoutText}>Sign Out</Text>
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
    flexShrink: 0,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  profileMeta: {
    fontSize: 16,
    color: '#BFDBFE',
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 15,
    color: '#93C5FD',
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
    flex: 1,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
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
  field: {marginBottom: 12},
  fieldLabel: {fontSize: 18, fontWeight: '600', color: '#374151', marginBottom: 8},
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 20,
    color: '#111827',
  },
  goalEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  goalEditSelected: {borderColor: '#22C55E', backgroundColor: '#F0FDF4'},
  goalEditText: {fontSize: 18, color: '#374151', flex: 1},
  goalEditSelectedText: {color: '#15803D', fontWeight: '600'},
  editActions: {flexDirection: 'row', gap: 12, marginTop: 8},
  cancelBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#D1D5DB',
  },
  cancelBtnText: {fontSize: 18, fontWeight: 'bold', color: '#374151'},
  saveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: '#22C55E',
  },
  saveBtnText: {fontSize: 18, fontWeight: 'bold', color: '#FFFFFF'},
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
    marginBottom: 12,
  },
  settingsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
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
  logoutButton: {
    backgroundColor: '#FEF2F2',
    borderRadius: 20,
    padding: 20,
    borderWidth: 3,
    borderColor: '#FECACA',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  logoutText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#DC2626',
  },
});
