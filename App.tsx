import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabBar } from './src/components/BottomTabBar';
import { GoalsModal } from './src/components/GoalsModal';
import { QuickAddModal, QuickAddMode } from './src/components/QuickAddModal';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { ExpensesScreen } from './src/screens/ExpensesScreen';
import { FitnessScreen } from './src/screens/FitnessScreen';
import { HabitsScreen } from './src/screens/HabitsScreen';
import { TrackerProvider } from './src/store/TrackerContext';
import { colors } from './src/theme/tokens';
import { TabRoute } from './src/types/tracker';

function AppShell() {
  const [activeTab, setActiveTab] = useState<TabRoute>('dashboard');
  const [quickAddVisible, setQuickAddVisible] = useState(false);
  const [quickAddMode, setQuickAddMode] = useState<QuickAddMode>('habit');
  const [goalsVisible, setGoalsVisible] = useState(false);

  const openQuickAdd = (mode?: QuickAddMode) => {
    if (mode) {
      setQuickAddMode(mode);
    } else if (activeTab === 'expenses') {
      setQuickAddMode('expense');
    } else if (activeTab === 'fitness') {
      setQuickAddMode('workout');
    } else {
      setQuickAddMode('habit');
    }
    setQuickAddVisible(true);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="light" />

      <View style={styles.content}>
        {activeTab === 'dashboard' && (
          <DashboardScreen
            onNavigate={setActiveTab}
            onOpenQuickAdd={(mode) => openQuickAdd(mode)}
            onOpenGoals={() => setGoalsVisible(true)}
          />
        )}
        {activeTab === 'habits' && (
          <HabitsScreen onAddHabit={() => openQuickAdd('habit')} />
        )}
        {activeTab === 'expenses' && (
          <ExpensesScreen
            onAddExpense={() => openQuickAdd('expense')}
            onOpenGoals={() => setGoalsVisible(true)}
          />
        )}
        {activeTab === 'fitness' && (
          <FitnessScreen onAddWorkout={() => openQuickAdd('workout')} />
        )}
      </View>

      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onQuickAdd={() => openQuickAdd()}
      />

      <QuickAddModal
        visible={quickAddVisible}
        initialMode={quickAddMode}
        onClose={() => setQuickAddVisible(false)}
      />

      <GoalsModal
        visible={goalsVisible}
        onClose={() => setGoalsVisible(false)}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <TrackerProvider>
        <AppShell />
      </TrackerProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flex: 1,
  },
});
