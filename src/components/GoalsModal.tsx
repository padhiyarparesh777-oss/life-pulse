import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme/tokens';
import { useTracker } from '../store/TrackerContext';

interface GoalsModalProps {
  visible: boolean;
  onClose: () => void;
}

const CURRENCIES = ['$', '€', '£', '₹', '¥'];

export function GoalsModal({ visible, onClose }: GoalsModalProps) {
  const { state, updateGoals, resetDemoData, clearAllData } = useTracker();
  const [budget, setBudget] = useState('');
  const [currency, setCurrency] = useState('$');
  const [stepsGoal, setStepsGoal] = useState('');
  const [waterGoal, setWaterGoal] = useState('');
  const [workoutGoal, setWorkoutGoal] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (visible) {
      setBudget(String(state.goals.monthlyBudget));
      setCurrency(state.goals.currencySymbol);
      setStepsGoal(String(state.goals.dailyStepsGoal));
      setWaterGoal(String(state.goals.dailyWaterGoalMl));
      setWorkoutGoal(String(state.goals.weeklyWorkoutMinutesGoal));
      setConfirmClear(false);
    }
  }, [visible, state.goals]);

  const handleSave = () => {
    updateGoals({
      monthlyBudget: Math.max(50, parseFloat(budget) || state.goals.monthlyBudget),
      currencySymbol: currency,
      dailyStepsGoal: Math.max(1000, parseInt(stepsGoal, 10) || state.goals.dailyStepsGoal),
      dailyWaterGoalMl: Math.max(500, parseInt(waterGoal, 10) || state.goals.dailyWaterGoalMl),
      weeklyWorkoutMinutesGoal: Math.max(
        30,
        parseInt(workoutGoal, 10) || state.goals.weeklyWorkoutMinutesGoal,
      ),
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Goals & Preferences</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>Currency</Text>
            <View style={styles.chipRow}>
              {CURRENCIES.map((sym) => (
                <Pressable
                  key={sym}
                  onPress={() => setCurrency(sym)}
                  style={[styles.currencyChip, currency === sym && styles.currencyChipActive]}
                >
                  <Text
                    style={[
                      styles.currencyText,
                      currency === sym && { color: colors.primary, fontWeight: '700' },
                    ]}
                  >
                    {sym}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Monthly Budget ({currency})</Text>
            <TextInput
              value={budget}
              onChangeText={setBudget}
              keyboardType="decimal-pad"
              style={styles.input}
            />

            <Text style={styles.label}>Daily Steps Goal</Text>
            <TextInput
              value={stepsGoal}
              onChangeText={setStepsGoal}
              keyboardType="number-pad"
              style={styles.input}
            />

            <Text style={styles.label}>Daily Water Goal (ml)</Text>
            <TextInput
              value={waterGoal}
              onChangeText={setWaterGoal}
              keyboardType="number-pad"
              style={styles.input}
            />

            <Text style={styles.label}>Weekly Workout Goal (minutes)</Text>
            <TextInput
              value={workoutGoal}
              onChangeText={setWorkoutGoal}
              keyboardType="number-pad"
              style={styles.input}
            />

            <View style={styles.divider} />
            <Text style={styles.sectionTitle}>Data Management</Text>

            <View style={styles.dataRow}>
              <Pressable
                onPress={() => {
                  resetDemoData();
                  onClose();
                }}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>Restore Demo Data</Text>
              </Pressable>

              {!confirmClear ? (
                <Pressable
                  onPress={() => setConfirmClear(true)}
                  style={styles.dangerOutlineBtn}
                >
                  <Text style={styles.dangerText}>Clear All Data</Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => {
                    clearAllData();
                    onClose();
                  }}
                  style={styles.dangerSolidBtn}
                >
                  <Text style={styles.dangerSolidText}>Tap to Confirm</Text>
                </Pressable>
              )}
            </View>
          </ScrollView>

          <Pressable onPress={handleSave} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Save Goals</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 7, 13, 0.72)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 19,
    fontWeight: '700',
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginTop: spacing.md,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    color: colors.textPrimary,
    fontSize: 15,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  currencyChip: {
    width: 44,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currencyChipActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  currencyText: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  dataRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  dangerOutlineBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
  },
  dangerText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  dangerSolidBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: radius.md,
    backgroundColor: colors.danger,
    alignItems: 'center',
  },
  dangerSolidText: {
    color: colors.bg,
    fontSize: 13,
    fontWeight: '800',
  },
  saveBtn: {
    marginTop: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnText: {
    color: colors.bg,
    fontSize: 15,
    fontWeight: '800',
  },
});
