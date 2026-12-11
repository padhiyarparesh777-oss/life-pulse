import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../components/Card';
import { BarDatum, MiniBarChart } from '../components/MiniBarChart';
import { ProgressBar } from '../components/ProgressBar';
import { useTracker } from '../store/TrackerContext';
import { colors, radius, spacing } from '../theme/tokens';
import { ExpenseCategory } from '../types/tracker';
import {
  formatReadableDate,
  getDayShortLabel,
  getLastNDays,
  isSameMonth,
} from '../utils/date';
import { clampPercent, formatCurrency } from '../utils/format';

interface ExpensesScreenProps {
  onAddExpense: () => void;
  onOpenGoals: () => void;
}

const CATEGORIES: ('All' | ExpenseCategory)[] = [
  'All',
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Health',
  'Fun',
];

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Food: '#F59E0B',
  Transport: '#38BDF8',
  Bills: '#FB7185',
  Shopping: '#A78BFA',
  Health: '#22C55E',
  Fun: '#EC4899',
};

export function ExpensesScreen({ onAddExpense, onOpenGoals }: ExpensesScreenProps) {
  const { state, todayKey, deleteExpense } = useTracker();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ExpenseCategory>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sym = state.goals.currencySymbol;
  const last7Days = useMemo(() => getLastNDays(7), []);

  const monthExpenses = useMemo(
    () => state.expenses.filter((e) => isSameMonth(e.date, todayKey)),
    [state.expenses, todayKey],
  );

  const monthSpend = useMemo(
    () => monthExpenses.reduce((sum, e) => sum + e.amount, 0),
    [monthExpenses],
  );

  const todaySpend = useMemo(
    () =>
      state.expenses
        .filter((e) => e.date === todayKey)
        .reduce((sum, e) => sum + e.amount, 0),
    [state.expenses, todayKey],
  );

  const remaining = state.goals.monthlyBudget - monthSpend;
  const usedPct =
    state.goals.monthlyBudget > 0
      ? Math.round((monthSpend / state.goals.monthlyBudget) * 100)
      : 0;

  const weeklyChartData = useMemo<BarDatum[]>(() => {
    return last7Days.map((day) => {
      const total = state.expenses
        .filter((e) => e.date === day)
        .reduce((sum, e) => sum + e.amount, 0);
      return {
        label: getDayShortLabel(day),
        value: total,
        isToday: day === todayKey,
        displayValue: total > 0 ? `${sym}${Math.round(total)}` : undefined,
      };
    });
  }, [last7Days, state.expenses, todayKey, sym]);

  const categoryTotals = useMemo(() => {
    const map: Partial<Record<ExpenseCategory, number>> = {};
    for (const exp of monthExpenses) {
      map[exp.category] = (map[exp.category] ?? 0) + exp.amount;
    }
    return Object.entries(map)
      .map(([cat, total]) => ({
        category: cat as ExpenseCategory,
        total: total ?? 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [monthExpenses]);

  const filteredExpenses = useMemo(() => {
    const list =
      selectedCategory === 'All'
        ? state.expenses
        : state.expenses.filter((e) => e.category === selectedCategory);
    return [...list].sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [state.expenses, selectedCategory]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Expenses & Budget</Text>
          <Text style={styles.subtitle}>
            Today: {formatCurrency(todaySpend, sym)} · {monthExpenses.length} this month
          </Text>
        </View>
        <Pressable onPress={onAddExpense} style={styles.addBtn}>
          <Ionicons name="add" size={18} color={colors.bg} />
          <Text style={styles.addBtnText}>Log</Text>
        </Pressable>
      </View>

      <Card accentColor="rgba(245, 158, 11, 0.35)" style={styles.budgetCard}>
        <View style={styles.budgetTop}>
          <View>
            <Text style={styles.budgetLabel}>Spent This Month</Text>
            <Text style={styles.budgetBig}>{formatCurrency(monthSpend, sym)}</Text>
          </View>
          <Pressable onPress={onOpenGoals} style={styles.budgetEditBtn}>
            <Text style={styles.budgetEditText}>
              Cap: {formatCurrency(state.goals.monthlyBudget, sym)}
            </Text>
          </Pressable>
        </View>

        <ProgressBar
          percent={clampPercent(usedPct)}
          color={usedPct > 95 ? colors.danger : usedPct > 75 ? colors.warning : colors.expenses}
          height={10}
        />

        <View style={styles.budgetFooter}>
          <Text style={[styles.budgetSub, remaining < 0 && { color: colors.danger }]}>
            {remaining >= 0
              ? `${formatCurrency(remaining, sym)} left in budget`
              : `Over budget by ${formatCurrency(Math.abs(remaining), sym)}`}
          </Text>
          <Text style={styles.budgetPct}>{usedPct}% used</Text>
        </View>
      </Card>

      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Last 7 Days Spending</Text>
        <MiniBarChart
          data={weeklyChartData}
          color={colors.expenses}
          emptyLabel="No expenses logged in the last 7 days"
        />
      </Card>

      {categoryTotals.length > 0 && (
        <Card style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Monthly Breakdown</Text>
          <View style={styles.breakdownList}>
            {categoryTotals.map((item) => {
              const share = monthSpend > 0 ? Math.round((item.total / monthSpend) * 100) : 0;
              return (
                <View key={item.category} style={styles.breakdownItem}>
                  <View style={styles.breakdownHeader}>
                    <Text style={styles.breakdownCat}>{item.category}</Text>
                    <Text style={styles.breakdownVal}>
                      {formatCurrency(item.total, sym)} ({share}%)
                    </Text>
                  </View>
                  <ProgressBar
                    percent={share}
                    color={CATEGORY_COLORS[item.category]}
                    height={6}
                  />
                </View>
              );
            })}
          </View>
        </Card>
      )}

      <View style={styles.filterWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>{cat}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <Card style={styles.sectionCard}>
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Transactions</Text>
          <Text style={styles.listCount}>{filteredExpenses.length} entries</Text>
        </View>

        {filteredExpenses.length === 0 ? (
          <Text style={styles.emptyText}>No expenses in this category yet.</Text>
        ) : (
          <View style={styles.txList}>
            {filteredExpenses.map((exp) => {
              const isConfirming = confirmDeleteId === exp.id;
              const catColor = CATEGORY_COLORS[exp.category];
              return (
                <View key={exp.id} style={styles.txRow}>
                  <View style={[styles.txDot, { backgroundColor: catColor }]} />
                  <View style={styles.txMid}>
                    <Text style={styles.txTitle}>{exp.title}</Text>
                    <Text style={styles.txSub}>
                      {exp.category} · {formatReadableDate(exp.date)}
                      {exp.note ? ` · ${exp.note}` : ''}
                    </Text>
                  </View>
                  <View style={styles.txRight}>
                    <Text style={styles.txAmount}>{formatCurrency(exp.amount, sym)}</Text>
                    {!isConfirming ? (
                      <Pressable onPress={() => setConfirmDeleteId(exp.id)} hitSlop={8}>
                        <Ionicons name="trash-outline" size={16} color={colors.textMuted} />
                      </Pressable>
                    ) : (
                      <View style={styles.confirmRow}>
                        <Pressable onPress={() => setConfirmDeleteId(null)}>
                          <Text style={styles.cancelText}>No</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            deleteExpense(exp.id);
                            setConfirmDeleteId(null);
                          }}
                        >
                          <Text style={styles.deleteText}>Del</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.expenses,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    borderRadius: radius.pill,
  },
  addBtnText: {
    color: colors.bg,
    fontSize: 13,
    fontWeight: '800',
  },
  budgetCard: {
    gap: spacing.md,
  },
  budgetTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  budgetLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  budgetBig: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 2,
  },
  budgetEditBtn: {
    backgroundColor: colors.expensesSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  budgetEditText: {
    color: colors.expenses,
    fontSize: 12,
    fontWeight: '700',
  },
  budgetFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  budgetSub: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  budgetPct: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  sectionCard: {
    gap: spacing.md,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  breakdownList: {
    gap: spacing.md,
  },
  breakdownItem: {
    gap: 6,
  },
  breakdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  breakdownCat: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  breakdownVal: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  filterWrap: {
    marginVertical: 2,
  },
  filterRow: {
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterChipActive: {
    borderColor: colors.expenses,
    backgroundColor: colors.expensesSoft,
  },
  filterText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  filterTextActive: {
    color: colors.expenses,
    fontWeight: '700',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listCount: {
    color: colors.textMuted,
    fontSize: 12,
  },
  txList: {
    gap: spacing.md,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 4,
  },
  txDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
  },
  txMid: {
    flex: 1,
  },
  txTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  txSub: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  txRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  txAmount: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  confirmRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cancelText: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  deleteText: {
    color: colors.danger,
    fontSize: 11,
    fontWeight: '700',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 13,
  },
});
