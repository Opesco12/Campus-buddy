import { Stack, router } from "expo-router";
import { Filter, Plus } from "lucide-react-native";
import React, { useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { ExpenseItem } from "@/components/ExpenseItem";
import { ExpensePieChart } from "@/components/ExpensePieChart";
import { expenseCategories } from "@/constants/categories";
import { colors } from "@/constants/colors";
import { useExpenseStore } from "@/stores/expenseStore";

export default function ExpensesScreen() {
  const { expenses } = useExpenseStore();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [timeFrame, setTimeFrame] = useState<"all" | "day" | "week" | "month">(
    "all"
  );
  const [showChart, setShowChart] = useState(true);

  const filteredExpenses = expenses.filter((expense) => {
    // Filter by category if selected
    if (selectedCategory && expense.categoryId !== selectedCategory) {
      return false;
    }

    // Filter by time frame
    if (timeFrame !== "all") {
      const now = new Date();
      const expenseDate = new Date(expense.date);

      switch (timeFrame) {
        case "day":
          return (
            expenseDate.getDate() === now.getDate() &&
            expenseDate.getMonth() === now.getMonth() &&
            expenseDate.getFullYear() === now.getFullYear()
          );
        case "week":
          const weekStart = new Date(now);
          weekStart.setDate(now.getDate() - now.getDay());
          weekStart.setHours(0, 0, 0, 0);
          return expenseDate >= weekStart;
        case "month":
          return (
            expenseDate.getMonth() === now.getMonth() &&
            expenseDate.getFullYear() === now.getFullYear()
          );
        default:
          return true;
      }
    }

    return true;
  });

  const handleAddExpense = () => {
    router.push("/modal");
  };

  const handleCategoryFilter = (categoryId: string) => {
    setSelectedCategory(selectedCategory === categoryId ? null : categoryId);
  };

  const handleTimeFrameFilter = (frame: "all" | "day" | "week" | "month") => {
    setTimeFrame(frame);
  };

  const toggleChart = () => {
    setShowChart(!showChart);
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: "Expenses",
          headerRight: () => (
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddExpense}
            >
              <Plus
                size={20}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.filters}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.timeFrameFilters}
        >
          {[
            { value: "all", label: "All Time" },
            { value: "day", label: "Today" },
            { value: "week", label: "This Week" },
            { value: "month", label: "This Month" },
          ].map((frame, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.timeFrameButton,
                timeFrame === frame.value && styles.timeFrameButtonActive,
              ]}
              onPress={() => handleTimeFrameFilter(frame.value as any)}
            >
              <Text
                style={[
                  styles.timeFrameText,
                  timeFrame === frame.value && styles.timeFrameTextActive,
                ]}
              >
                {frame.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.categoryFilters}>
          <View style={styles.filterHeader}>
            <Filter
              size={16}
              color={colors.textLight}
            />
            <Text style={styles.filterTitle}>Filter by Category</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryButtons}
          >
            {expenseCategories.map((category, index) => {
              const Icon = category.icon;
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.categoryButton,
                    selectedCategory === category.id && {
                      backgroundColor: category.color + "20",
                      borderColor: category.color,
                    },
                  ]}
                  onPress={() => handleCategoryFilter(category.id)}
                >
                  <Icon
                    size={16}
                    color={
                      selectedCategory === category.id
                        ? category.color
                        : colors.textLight
                    }
                  />
                  <Text
                    style={[
                      styles.categoryButtonText,
                      selectedCategory === category.id && {
                        color: category.color,
                        fontWeight: "600",
                      },
                    ]}
                  >
                    {category.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>

      <View style={styles.chartToggleContainer}>
        <TouchableOpacity
          style={styles.chartToggleButton}
          onPress={toggleChart}
        >
          <Text style={styles.chartToggleText}>
            {showChart ? "Hide Chart" : "Show Chart"}
          </Text>
        </TouchableOpacity>
      </View>

      {showChart && (
        <ExpensePieChart timeFrame={timeFrame === "all" ? "all" : timeFrame} />
      )}

      {filteredExpenses.length > 0 ? (
        <FlatList
          data={filteredExpenses}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ExpenseItem
              expense={item}
              onPress={() => router.push(`/modal?id=${item.id}`)}
            />
          )}
          contentContainerStyle={styles.expensesList}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>No expenses found</Text>
          <Text style={styles.emptyStateText}>
            {selectedCategory || timeFrame !== "all"
              ? "Try changing your filters or add a new expense."
              : "Tap the + button to add your first expense."}
          </Text>
          <TouchableOpacity
            style={styles.addExpenseButton}
            onPress={handleAddExpense}
          >
            <Text style={styles.addExpenseButtonText}>Add Expense</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  filters: {
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: colors.background,
  },
  timeFrameFilters: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  timeFrameButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.card,
    marginRight: 8,
  },
  timeFrameButtonActive: {
    backgroundColor: colors.primary,
  },
  timeFrameText: {
    fontSize: 14,
    color: colors.textLight,
  },
  timeFrameTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  categoryFilters: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  filterHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  filterTitle: {
    fontSize: 14,
    color: colors.textLight,
    marginLeft: 4,
  },
  categoryButtons: {
    paddingBottom: 8,
  },
  categoryButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.card,
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryButtonText: {
    fontSize: 12,
    color: colors.textLight,
    marginLeft: 4,
  },
  chartToggleContainer: {
    alignItems: "center",
    marginVertical: 8,
  },
  chartToggleButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chartToggleText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "600",
  },
  expensesList: {
    padding: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: colors.textLight,
    textAlign: "center",
    marginBottom: 24,
  },
  addExpenseButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addExpenseButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },
});
