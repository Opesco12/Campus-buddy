import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { BarChart } from "react-native-chart-kit";
import { colors } from "@/constants/colors";
import { useWalletStore } from "@/stores/walletStore";
import { useUserStore } from "@/stores/userStore";

type IncomeBarChartProps = {
  timeFrame: "month" | "year";
};

export const IncomeBarChart = ({ timeFrame }: IncomeBarChartProps) => {
  const { incomes } = useWalletStore();
  const { user } = useUserStore();

  // Get current date
  const now = new Date();

  // Prepare data based on timeFrame
  let labels: string[] = [];
  let data: number[] = [];

  if (timeFrame === "month") {
    // Current month - split into weeks
    labels = ["Week 1", "Week 2", "Week 3", "Week 4"];

    // Initialize data array with zeros
    data = [0, 0, 0, 0];

    // Get start of month
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Fill data array with income totals for each week
    incomes.forEach((income) => {
      const incomeDate = new Date(income.date);
      if (
        incomeDate.getMonth() === now.getMonth() &&
        incomeDate.getFullYear() === now.getFullYear()
      ) {
        // Determine which week of the month
        const dayOfMonth = incomeDate.getDate();
        let weekIndex = Math.floor((dayOfMonth - 1) / 7);
        if (weekIndex > 3) weekIndex = 3; // Cap at week 4
        data[weekIndex] += income.amount;
      }
    });
  } else if (timeFrame === "year") {
    // Current year - by months
    labels = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    // Initialize data array with zeros
    data = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

    // Fill data array with income totals for each month
    incomes.forEach((income) => {
      const incomeDate = new Date(income.date);
      if (incomeDate.getFullYear() === now.getFullYear()) {
        const monthIndex = incomeDate.getMonth();
        data[monthIndex] += income.amount;
      }
    });
  }

  // If no income, show empty state
  if (data.every((value) => value === 0)) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No income data to display</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {timeFrame === "month" ? "Monthly Income" : "Yearly Income"}
      </Text>
      <BarChart
        data={{
          labels,
          datasets: [
            {
              data,
            },
          ],
        }}
        width={Dimensions.get("window").width - 32}
        height={220}
        yAxisLabel={user?.currency || "₦"}
        yAxisSuffix=""
        chartConfig={{
          backgroundColor: colors.success,
          backgroundGradientFrom: colors.success,
          backgroundGradientTo: "#4CAF50",
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
          style: {
            borderRadius: 16,
          },
          barPercentage: 0.6,
        }}
        style={{
          marginVertical: 8,
          borderRadius: 16,
        }}
      />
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
});
