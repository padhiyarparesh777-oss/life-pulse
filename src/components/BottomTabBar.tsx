import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme/tokens';
import { TabRoute } from '../types/tracker';

interface BottomTabBarProps {
  activeTab: TabRoute;
  onSelectTab: (tab: TabRoute) => void;
  onQuickAdd: () => void;
}

const LEFT_TABS: { key: TabRoute; label: string; icon: keyof typeof Ionicons.glyphMap; activeColor: string }[] = [
  { key: 'dashboard', label: 'Overview', icon: 'grid', activeColor: colors.primary },
  { key: 'habits', label: 'Habits', icon: 'checkmark-circle', activeColor: colors.habits },
];

const RIGHT_TABS: { key: TabRoute; label: string; icon: keyof typeof Ionicons.glyphMap; activeColor: string }[] = [
  { key: 'expenses', label: 'Expenses', icon: 'wallet', activeColor: colors.expenses },
  { key: 'fitness', label: 'Fitness', icon: 'barbell', activeColor: colors.fitness },
];

export function BottomTabBar({ activeTab, onSelectTab, onQuickAdd }: BottomTabBarProps) {
  const renderTab = (tab: (typeof LEFT_TABS)[number]) => {
    const isActive = activeTab === tab.key;
    return (
      <Pressable
        key={tab.key}
        onPress={() => onSelectTab(tab.key)}
        style={styles.tabButton}
        accessibilityRole="button"
        accessibilityLabel={tab.label}
      >
        <Ionicons
          name={isActive ? tab.icon : (`${tab.icon}-outline` as keyof typeof Ionicons.glyphMap)}
          size={22}
          color={isActive ? tab.activeColor : colors.textMuted}
        />
        <Text style={[styles.tabLabel, isActive && { color: tab.activeColor, fontWeight: '700' }]}>
          {tab.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.bar}>
      {LEFT_TABS.map(renderTab)}

      <Pressable
        onPress={onQuickAdd}
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        accessibilityRole="button"
        accessibilityLabel="Quick add entry"
      >
        <Ionicons name="add" size={26} color={colors.bg} />
      </Pressable>

      {RIGHT_TABS.map(renderTab)}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 2,
  },
  tabLabel: {
    fontSize: 11,
    color: colors.textMuted,
    fontWeight: '500',
  },
  fab: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.sm,
    elevation: 4,
  },
  fabPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
});
