import { BrokeAlert } from "@/components/BrokeAlert";
import { ExpenseItem } from "@/components/ExpenseItem";
import { SavingsGoalCard } from "@/components/SavingsGoalCard";
import { TipCard } from "@/components/TipCard";
import { WalletCard } from "@/components/WalletCard";
import { colors } from "@/constants/colors";
import { getRandomTip } from "@/constants/tips";
import { useExpenseStore } from "@/stores/expenseStore";
import { useUserStore } from "@/stores/userStore";
import { useWalletStore } from "@/stores/walletStore";
import { Stack, router } from "expo-router";
import { ArrowRight, User } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function DashboardScreen() {
  const { user } = useUserStore();
  const { balance, savingsGoal, isBrokeAlertTriggered } = useWalletStore();
  const { expenses, getTotalExpenses } = useExpenseStore();

  const [refreshing, setRefreshing] = useState(false);
  const [tip, setTip] = useState(getRandomTip());
  const [showBrokeAlert, setShowBrokeAlert] = useState(false);

  useEffect(() => {
    if (user) {
      setShowBrokeAlert(isBrokeAlertTriggered(user.brokeAlertThreshold));
    }
  }, [balance, user]);

  const onRefresh = () => {
    setRefreshing(true);
    // Refresh data
    setTip(getRandomTip());
    setRefreshing(false);
  };

  const handleAddExpense = () => {
    router.push("/modal");
  };

  const handleAddIncome = () => {
    router.push("/modal?type=income");
  };

  const handleContributeSavings = () => {
    router.push("/modal?type=savings");
  };

  const recentExpenses = expenses.slice(0, 5);

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      }
    >
      <Stack.Screen
        options={{
          title: "Welcome",
          headerTitleStyle: {
            fontWeight: "700",
          },
          headerRight: () => (
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => router.push("/profile")}
            >
              <User
                size={20}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          ),
        }}
      />

      {showBrokeAlert && user && (
        <BrokeAlert
          threshold={user.brokeAlertThreshold}
          balance={balance}
          currency={user?.currency || "₦"}
          onDismiss={() => setShowBrokeAlert(false)}
        />
      )}

      <WalletCard
        balance={balance}
        onAddIncome={handleAddIncome}
        onAddExpense={handleAddExpense}
      />

      <SavingsGoalCard
        current={savingsGoal.current}
        target={savingsGoal.target}
        onContribute={handleContributeSavings}
      />

      <TipCard tip={tip} />

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Expenses</Text>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/expenses")}
            style={styles.seeAllButton}
          >
            <Text style={styles.seeAllText}>See All</Text>
            <ArrowRight
              size={16}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>

        {recentExpenses.length > 0 ? (
          <View style={styles.expensesList}>
            {recentExpenses.map((expense) => (
              <ExpenseItem
                key={expense.id}
                expense={expense}
                onPress={() => router.push(`/modal?id=${expense.id}`)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              No expenses yet. Tap "Add Expense" to get started.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>Today</Text>
          <Text style={styles.summaryValue}>
            {user?.currency || "₦"}
            {getTotalExpenses("day").toLocaleString()}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>This Week</Text>
          <Text style={styles.summaryValue}>
            {user?.currency || "₦"}
            {getTotalExpenses("week").toLocaleString()}
          </Text>
        </View>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryLabel}>This Month</Text>
          <Text style={styles.summaryValue}>
            {user?.currency || "₦"}
            {getTotalExpenses("month").toLocaleString()}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  section: {
    marginTop: 16,
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  seeAllText: {
    fontSize: 14,
    color: colors.primary,
    marginRight: 4,
  },
  expensesList: {
    marginBottom: 16,
  },
  emptyState: {
    padding: 24,
    backgroundColor: colors.card,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 14,
    color: colors.textLight,
    textAlign: "center",
  },
  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 24,
  },
  summaryItem: {
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 12,
    color: colors.textLight,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
});
