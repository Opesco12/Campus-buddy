import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Stack } from "expo-router";
import { colors } from "@/constants/colors";
import { ExpensePieChart } from "@/components/ExpensePieChart";
import { ExpenseBarChart } from "@/components/ExpenseBarChart";
import { IncomeBarChart } from "@/components/IncomeBarChart";
import { useWalletStore } from "@/stores/walletStore";
import { useExpenseStore } from "@/stores/expenseStore";
import { useUserStore } from "@/stores/userStore";

export default function AnalyticsScreen() {
  const { balance, savingsGoal } = useWalletStore();
  const { getTotalExpenses } = useExpenseStore();
  const { user } = useUserStore();

  const [expenseTimeFrame, setExpenseTimeFrame] = useState<
    "day" | "week" | "month" | "year" | "all"
  >("month");
  const [barChartTimeFrame, setBarChartTimeFrame] = useState<"week" | "month">(
    "week"
  );
  const [incomeTimeFrame, setIncomeTimeFrame] = useState<"month" | "year">(
    "month"
  );

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Stack.Screen
        options={{
          title: "Analytics",
        }}
      />

      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Balance</Text>
          <Text style={styles.summaryValue}>
            {user?.currency || "₦"}
            {balance.toLocaleString()}
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Expenses</Text>
          <Text style={[styles.summaryValue, { color: colors.danger }]}>
            {user?.currency || "₦"}
            {getTotalExpenses("month").toLocaleString()}
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Savings</Text>
          <Text style={[styles.summaryValue, { color: colors.success }]}>
            {user?.currency || "₦"}
            {savingsGoal.current.toLocaleString()}
          </Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Expense Distribution</Text>
        <View style={styles.timeFrameSelector}>
          {["day", "week", "month", "year", "all"].map((frame, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.timeFrameButton,
                expenseTimeFrame === frame && styles.timeFrameButtonActive,
              ]}
              onPress={() => setExpenseTimeFrame(frame as any)}
            >
              <Text
                style={[
                  styles.timeFrameText,
                  expenseTimeFrame === frame && styles.timeFrameTextActive,
                ]}
              >
                {frame === "day"
                  ? "Day"
                  : frame === "week"
                  ? "Week"
                  : frame === "month"
                  ? "Month"
                  : frame === "year"
                  ? "Year"
                  : "All"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ExpensePieChart timeFrame={expenseTimeFrame} />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Expense Trends</Text>
        <View style={styles.timeFrameSelector}>
          {["week", "month"].map((frame, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.timeFrameButton,
                barChartTimeFrame === frame && styles.timeFrameButtonActive,
              ]}
              onPress={() => setBarChartTimeFrame(frame as any)}
            >
              <Text
                style={[
                  styles.timeFrameText,
                  barChartTimeFrame === frame && styles.timeFrameTextActive,
                ]}
              >
                {frame === "week" ? "Weekly" : "Monthly"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ExpenseBarChart timeFrame={barChartTimeFrame} />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Income Analysis</Text>
        <View style={styles.timeFrameSelector}>
          {["month", "year"].map((frame, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.timeFrameButton,
                incomeTimeFrame === frame && styles.timeFrameButtonActive,
              ]}
              onPress={() => setIncomeTimeFrame(frame as any)}
            >
              <Text
                style={[
                  styles.timeFrameText,
                  incomeTimeFrame === frame && styles.timeFrameTextActive,
                ]}
              >
                {frame === "month" ? "Monthly" : "Yearly"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <IncomeBarChart timeFrame={incomeTimeFrame} />

      <View style={styles.insightsContainer}>
        <Text style={styles.insightsTitle}>Financial Insights</Text>
        <View style={styles.insightCard}>
          <Text style={styles.insightText}>
            Your highest expense category is {getHighestExpenseCategory()}.
          </Text>
        </View>
        <View style={styles.insightCard}>
          <Text style={styles.insightText}>{getSavingsInsight()}</Text>
        </View>
        <View style={styles.insightCard}>
          <Text style={styles.insightText}>{getSpendingTrendInsight()}</Text>
        </View>
      </View>
    </ScrollView>
  );

  // Helper functions for insights
  function getHighestExpenseCategory() {
    const { getCategoryTotals } = useExpenseStore.getState();
    const categoryTotals = getCategoryTotals("month");

    if (categoryTotals.length === 0) return "not available";

    const highestCategory = categoryTotals.reduce((prev, current) =>
      prev.total > current.total ? prev : current
    );

    const category = getCategoryById(highestCategory.categoryId);
    return category.name;
  }

  function getSavingsInsight() {
    const { savingsGoal } = useWalletStore.getState();
    const percentage = (savingsGoal.current / savingsGoal.target) * 100;

    if (percentage >= 100) {
      return "Congratulations! You've reached your savings goal.";
    } else if (percentage >= 75) {
      return "You're close to reaching your savings goal!";
    } else if (percentage >= 50) {
      return "You're halfway to your savings goal. Keep it up!";
    } else if (percentage >= 25) {
      return "You've started making progress on your savings goal.";
    } else {
      return "Consider contributing more to your savings goal.";
    }
  }

  function getSpendingTrendInsight() {
    const { getTotalExpenses } = useExpenseStore.getState();
    const thisWeek = getTotalExpenses("week");

    // Get last week's expenses
    const now = new Date();
    const lastWeekStart = new Date(now);
    lastWeekStart.setDate(now.getDate() - 7 - now.getDay());
    lastWeekStart.setHours(0, 0, 0, 0);

    const lastWeekEnd = new Date(now);
    lastWeekEnd.setDate(now.getDate() - now.getDay() - 1);
    lastWeekEnd.setHours(23, 59, 59, 999);

    const { expenses } = useExpenseStore.getState();
    const lastWeekExpenses = expenses
      .filter((expense) => {
        const expenseDate = new Date(expense.date);
        return expenseDate >= lastWeekStart && expenseDate <= lastWeekEnd;
      })
      .reduce((total, expense) => total + expense.amount, 0);

    if (lastWeekExpenses === 0) {
      return "No spending data available for comparison.";
    }

    const percentChange =
      ((thisWeek - lastWeekExpenses) / lastWeekExpenses) * 100;

    if (percentChange > 20) {
      return "Your spending has increased significantly compared to last week.";
    } else if (percentChange > 5) {
      return "Your spending has slightly increased compared to last week.";
    } else if (percentChange < -20) {
      return "Great job! You've significantly reduced your spending compared to last week.";
    } else if (percentChange < -5) {
      return "You've reduced your spending compared to last week.";
    } else {
      return "Your spending is consistent with last week.";
    }
  }
}

import { getCategoryById } from "@/constants/categories";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  summaryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    marginHorizontal: 4,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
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
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  timeFrameSelector: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 2,
  },
  timeFrameButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
  },
  timeFrameButtonActive: {
    backgroundColor: colors.primary,
  },
  timeFrameText: {
    fontSize: 12,
    color: colors.textLight,
  },
  timeFrameTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  insightsContainer: {
    padding: 16,
    marginBottom: 24,
  },
  insightsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 12,
  },
  insightCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  insightText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20,
  },
});
