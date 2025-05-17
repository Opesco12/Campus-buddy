import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { PieChart } from "react-native-chart-kit";
import { colors } from "@/constants/colors";
import { useExpenseStore } from "@/stores/expenseStore";
import { useUserStore } from "@/stores/userStore";
import { expenseCategories, getCategoryById } from "@/constants/categories";

type ExpensePieChartProps = {
  timeFrame: "day" | "week" | "month" | "year" | "all";
};

export const ExpensePieChart = ({ timeFrame }: ExpensePieChartProps) => {
  const { getCategoryTotals, getTotalExpenses } = useExpenseStore();
  const { user } = useUserStore();

  const categoryTotals = getCategoryTotals(
    timeFrame === "all" ? undefined : timeFrame
  );
  const totalExpenses = getTotalExpenses(
    timeFrame === "all" ? undefined : timeFrame
  );

  // Filter out categories with zero expenses
  const filteredCategoryTotals = categoryTotals.filter((cat) => cat.total > 0);

  // If no expenses, show empty state
  if (filteredCategoryTotals.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No expenses to display</Text>
      </View>
    );
  }

  // Prepare data for pie chart
  const chartData = filteredCategoryTotals.map((item) => {
    const category = getCategoryById(item.categoryId);
    return {
      name: category.name,
      amount: item.total,
      color: category.color,
      legendFontColor: colors.text,
      legendFontSize: 12,
    };
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Expense Distribution</Text>
      <PieChart
        data={chartData}
        width={Dimensions.get("window").width - 32}
        height={220}
        chartConfig={{
          backgroundColor: colors.background,
          backgroundGradientFrom: colors.background,
          backgroundGradientTo: colors.background,
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
          labelColor: (opacity = 1) => colors.text,
        }}
        accessor="amount"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute
      />

      <View style={styles.totalContainer}>
        <Text style={styles.totalLabel}>Total Expenses</Text>
        <Text style={styles.totalAmount}>
          {user?.currency || "₦"}
          {totalExpenses.toLocaleString()}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 16,
    textAlign: "center",
  },
  emptyContainer: {
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 12,
    margin: 16,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textLight,
  },
  totalContainer: {
    alignItems: "center",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalLabel: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 4,
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },
});
