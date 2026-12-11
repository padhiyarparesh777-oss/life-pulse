import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme/tokens';
import {
  ExpenseCategory,
  HabitCategory,
  WorkoutIntensity,
  WorkoutType,
} from '../types/tracker';
import { useTracker } from '../store/TrackerContext';
import { estimateCalories } from '../utils/format';

export type QuickAddMode = 'habit' | 'expense' | 'workout';

interface QuickAddModalProps {
  visible: boolean;
  initialMode: QuickAddMode;
  onClose: () => void;
}

const HABIT_EMOJIS = ['💧', '📚', '🎯', '🧘', '🏃', '🥗', '💤', '✍️'];
const HABIT_CATEGORIES: HabitCategory[] = ['health', 'mind', 'work', 'lifestyle'];
const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Health',
  'Fun',
];
const WORKOUT_TYPES: WorkoutType[] = [
  'Running',
  'Strength',
  'Cycling',
  'Yoga',
  'HIIT',
  'Walking',
];
const WORKOUT_INTENSITIES: WorkoutIntensity[] = ['Low', 'Moderate', 'High'];

export function QuickAddModal({ visible, initialMode, onClose }: QuickAddModalProps) {
  const { state, addHabit, addExpense, addWorkout } = useTracker();
  const [mode, setMode] = useState<QuickAddMode>(initialMode);
  const [errorMsg, setErrorMsg] = useState('');

  // Habit fields
  const [habitTitle, setHabitTitle] = useState('');
  const [habitEmoji, setHabitEmoji] = useState('💧');
  const [habitCategory, setHabitCategory] = useState<HabitCategory>('health');
  const [habitTarget, setHabitTarget] = useState('7');

  // Expense fields
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState<ExpenseCategory>('Food');
  const [expenseNote, setExpenseNote] = useState('');

  // Workout fields
  const [workoutTitle, setWorkoutTitle] = useState('');
  const [workoutType, setWorkoutType] = useState<WorkoutType>('Running');
  const [workoutDuration, setWorkoutDuration] = useState('30');
  const [workoutIntensity, setWorkoutIntensity] = useState<WorkoutIntensity>('Moderate');
  const [workoutCalories, setWorkoutCalories] = useState('285');
  const [caloriesEdited, setCaloriesEdited] = useState(false);

  useEffect(() => {
    if (visible) {
      setMode(initialMode);
      setErrorMsg('');
    }
  }, [visible, initialMode]);

  useEffect(() => {
    if (!caloriesEdited) {
      const mins = Math.max(0, parseInt(workoutDuration, 10) || 0);
      setWorkoutCalories(String(estimateCalories(workoutType, mins || 1, workoutIntensity)));
    }
  }, [workoutType, workoutDuration, workoutIntensity, caloriesEdited]);

  const resetForms = () => {
    setHabitTitle('');
    setHabitEmoji('💧');
    setHabitCategory('health');
    setHabitTarget('7');

    setExpenseTitle('');
    setExpenseAmount('');
    setExpenseCategory('Food');
    setExpenseNote('');

    setWorkoutTitle('');
    setWorkoutType('Running');
    setWorkoutDuration('30');
    setWorkoutIntensity('Moderate');
    setCaloriesEdited(false);
    setErrorMsg('');
  };

  const handleSave = () => {
    setErrorMsg('');

    if (mode === 'habit') {
      if (!habitTitle.trim()) {
        setErrorMsg('Please enter a habit name.');
        return;
      }
      const target = Math.max(1, Math.min(7, parseInt(habitTarget, 10) || 7));
      addHabit({
        title: habitTitle,
        emoji: habitEmoji,
        category: habitCategory,
        targetPerWeek: target,
      });
      resetForms();
      onClose();
      return;
    }

    if (mode === 'expense') {
      const parsed = parseFloat(expenseAmount);
      if (!expenseTitle.trim()) {
        setErrorMsg('Please enter what you spent on.');
        return;
      }
      if (Number.isNaN(parsed) || parsed <= 0) {
        setErrorMsg('Please enter a valid positive amount.');
        return;
      }
      addExpense({
        title: expenseTitle,
        amount: parsed,
        category: expenseCategory,
        note: expenseNote,
      });
      resetForms();
      onClose();
      return;
    }

    const duration = parseInt(workoutDuration, 10);
    if (Number.isNaN(duration) || duration <= 0) {
      setErrorMsg('Please enter workout duration in minutes.');
      return;
    }
    const cals = Math.max(0, parseInt(workoutCalories, 10) || 0);
    addWorkout({
      title: workoutTitle.trim() || `${workoutType} Session`,
      type: workoutType,
      durationMinutes: duration,
      calories: cals,
      intensity: workoutIntensity,
    });
    resetForms();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Quick Log</Text>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.modeSwitch}>
            {(['habit', 'expense', 'workout'] as QuickAddMode[]).map((m) => {
              const active = mode === m;
              const accent =
                m === 'habit' ? colors.habits : m === 'expense' ? colors.expenses : colors.fitness;
              return (
                <Pressable
                  key={m}
                  onPress={() => {
                    setMode(m);
                    setErrorMsg('');
                  }}
                  style={[
                    styles.modeTab,
                    active && { backgroundColor: colors.surfaceElevated, borderColor: accent },
                  ]}
                >
                  <Text style={[styles.modeTabText, active && { color: accent, fontWeight: '700' }]}>
                    {m === 'habit' ? 'Habit' : m === 'expense' ? 'Expense' : 'Workout'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {mode === 'habit' && (
              <>
                <Text style={styles.label}>Habit Name</Text>
                <TextInput
                  value={habitTitle}
                  onChangeText={setHabitTitle}
                  placeholder="e.g. Meditate 10 minutes"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />

                <Text style={styles.label}>Icon</Text>
                <View style={styles.chipRow}>
                  {HABIT_EMOJIS.map((emoji) => (
                    <Pressable
                      key={emoji}
                      onPress={() => setHabitEmoji(emoji)}
                      style={[styles.emojiChip, habitEmoji === emoji && styles.emojiChipActive]}
                    >
                      <Text style={styles.emojiText}>{emoji}</Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.label}>Category</Text>
                <View style={styles.chipRow}>
                  {HABIT_CATEGORIES.map((cat) => (
                    <Pressable
                      key={cat}
                      onPress={() => setHabitCategory(cat)}
                      style={[styles.chip, habitCategory === cat && styles.chipActiveHabits]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          habitCategory === cat && { color: colors.habits, fontWeight: '700' },
                        ]}
                      >
                        {cat}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.label}>Weekly Target (days/week)</Text>
                <View style={styles.chipRow}>
                  {['3', '5', '6', '7'].map((val) => (
                    <Pressable
                      key={val}
                      onPress={() => setHabitTarget(val)}
                      style={[styles.chip, habitTarget === val && styles.chipActiveHabits]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          habitTarget === val && { color: colors.habits, fontWeight: '700' },
                        ]}
                      >
                        {val}d / wk
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </>
            )}

            {mode === 'expense' && (
              <>
                <Text style={styles.label}>Title</Text>
                <TextInput
                  value={expenseTitle}
                  onChangeText={setExpenseTitle}
                  placeholder="e.g. Lunch bowl"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />

                <Text style={styles.label}>Amount ({state.goals.currencySymbol})</Text>
                <TextInput
                  value={expenseAmount}
                  onChangeText={setExpenseAmount}
                  placeholder="0.00"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="decimal-pad"
                  style={styles.input}
                />

                <Text style={styles.label}>Category</Text>
                <View style={styles.chipRow}>
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <Pressable
                      key={cat}
                      onPress={() => setExpenseCategory(cat)}
                      style={[styles.chip, expenseCategory === cat && styles.chipActiveExpenses]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          expenseCategory === cat && { color: colors.expenses, fontWeight: '700' },
                        ]}
                      >
                        {cat}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.label}>Note (optional)</Text>
                <TextInput
                  value={expenseNote}
                  onChangeText={setExpenseNote}
                  placeholder="Optional details..."
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </>
            )}

            {mode === 'workout' && (
              <>
                <Text style={styles.label}>Workout Type</Text>
                <View style={styles.chipRow}>
                  {WORKOUT_TYPES.map((type) => (
                    <Pressable
                      key={type}
                      onPress={() => setWorkoutType(type)}
                      style={[styles.chip, workoutType === type && styles.chipActiveFitness]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          workoutType === type && { color: colors.fitness, fontWeight: '700' },
                        ]}
                      >
                        {type}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.label}>Session Name (optional)</Text>
                <TextInput
                  value={workoutTitle}
                  onChangeText={setWorkoutTitle}
                  placeholder={`${workoutType} Session`}
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />

                <View style={styles.row}>
                  <View style={styles.halfCol}>
                    <Text style={styles.label}>Minutes</Text>
                    <TextInput
                      value={workoutDuration}
                      onChangeText={setWorkoutDuration}
                      keyboardType="number-pad"
                      style={styles.input}
                    />
                  </View>
                  <View style={styles.halfCol}>
                    <Text style={styles.label}>Est. Calories</Text>
                    <TextInput
                      value={workoutCalories}
                      onChangeText={(txt) => {
                        setCaloriesEdited(true);
                        setWorkoutCalories(txt);
                      }}
                      keyboardType="number-pad"
                      style={styles.input}
                    />
                  </View>
                </View>

                <Text style={styles.label}>Intensity</Text>
                <View style={styles.chipRow}>
                  {WORKOUT_INTENSITIES.map((lvl) => (
                    <Pressable
                      key={lvl}
                      onPress={() => setWorkoutIntensity(lvl)}
                      style={[styles.chip, workoutIntensity === lvl && styles.chipActiveFitness]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          workoutIntensity === lvl && { color: colors.fitness, fontWeight: '700' },
                        ]}
                      >
                        {lvl}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </>
            )}

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
          </ScrollView>

          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveBtn,
              {
                backgroundColor:
                  mode === 'habit'
                    ? colors.habits
                    : mode === 'expense'
                      ? colors.expenses
                      : colors.fitness,
              },
              pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.saveBtnText}>
              {mode === 'habit'
                ? 'Create Habit'
                : mode === 'expense'
                  ? 'Add Expense'
                  : 'Log Workout'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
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
    maxHeight: '88%',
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
  closeBtn: {
    padding: 4,
  },
  modeSwitch: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  modeTab: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
  },
  modeTabText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  body: {
    paddingBottom: spacing.md,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: spacing.sm,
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
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  chipActiveHabits: {
    borderColor: colors.habits,
    backgroundColor: colors.habitsSoft,
  },
  chipActiveExpenses: {
    borderColor: colors.expenses,
    backgroundColor: colors.expensesSoft,
  },
  chipActiveFitness: {
    borderColor: colors.fitness,
    backgroundColor: colors.fitnessSoft,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: 13,
    textTransform: 'capitalize',
  },
  emojiChip: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiChipActive: {
    borderColor: colors.habits,
    backgroundColor: colors.habitsSoft,
  },
  emojiText: {
    fontSize: 18,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfCol: {
    flex: 1,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    marginTop: spacing.md,
    fontWeight: '500',
  },
  saveBtn: {
    marginTop: spacing.md,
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
