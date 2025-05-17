import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Stack, router } from "expo-router";
import { useBudgetStore } from "@/stores/budgetStore";
import { useExpenseStore } from "@/stores/expenseStore";
import { useUserStore } from "@/stores/userStore";
import { BudgetCard } from "@/components/BudgetCard";
import { colors } from "@/constants/colors";
import { expenseCategories } from "@/constants/categories";
import { Plus } from "lucide-react-native";

export default function BudgetScreen() {
  const { budgets, getAllBudgetProgress } = useBudgetStore();
  const { getCategoryTotals } = useExpenseStore();
  const { user } = useUserStore();

  const [period, setPeriod] = useState<"weekly" | "monthly">("monthly");

  const budgetProgress = getAllBudgetProgress();
  const categoryTotals = getCategoryTotals("month");

  const handleAddBudget = () => {
    router.push("/modal?type=budget");
  };

  const handleEditBudget = (budgetId: string) => {
    router.push(`/modal?type=budget&id=${budgetId}`);
  };

  // Find categories without budgets
  const categoriesWithoutBudget = expenseCategories.filter(
    (category) => !budgets.some((budget) => budget.categoryId === category.id)
  );

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Stack.Screen
        options={{
          title: "Budget Planner",
          headerRight: () => (
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddBudget}
            >
              <Plus
                size={20}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.header}>
        <Text style={styles.title}>Budget Overview</Text>
        <View style={styles.periodSelector}>
          <TouchableOpacity
            style={[
              styles.periodButton,
              period === "weekly" && styles.periodButtonActive,
            ]}
            onPress={() => setPeriod("weekly")}
          >
            <Text
              style={[
                styles.periodButtonText,
                period === "weekly" && styles.periodButtonTextActive,
              ]}
            >
              Weekly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.periodButton,
              period === "monthly" && styles.periodButtonActive,
            ]}
            onPress={() => setPeriod("monthly")}
          >
            <Text
              style={[
                styles.periodButtonText,
                period === "monthly" && styles.periodButtonTextActive,
              ]}
            >
              Monthly
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.budgetList}>
        {budgetProgress
          .filter((budget) => {
            const matchingBudget = budgets.find(
              (b) => b.id === budget.budgetId
            );
            return matchingBudget?.period === period;
          })
          .map((budget) => (
            <BudgetCard
              key={budget.budgetId}
              categoryId={budget.categoryId}
              amount={budget.amount}
              spent={budget.spent}
              remaining={budget.remaining}
              percentage={budget.percentage}
              onPress={() => handleEditBudget(budget.budgetId)}
            />
          ))}

        {budgetProgress.filter((budget) => {
          const matchingBudget = budgets.find((b) => b.id === budget.budgetId);
          return matchingBudget?.period === period;
        }).length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>No {period} budgets yet</Text>
            <Text style={styles.emptyStateText}>
              Set up budgets to track your spending and save money.
            </Text>
            <TouchableOpacity
              style={styles.addBudgetButton}
              onPress={handleAddBudget}
            >
              <Text style={styles.addBudgetButtonText}>Add Budget</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {categoriesWithoutBudget.length > 0 && (
        <View style={styles.suggestionsSection}>
          <Text style={styles.suggestionsTitle}>Suggested Budgets</Text>
          <Text style={styles.suggestionsSubtitle}>
            Based on your spending patterns
          </Text>

          <View style={styles.suggestionsList}>
            {categoriesWithoutBudget.slice(0, 3).map((category) => {
              const categoryTotal = categoryTotals.find(
                (ct) => ct.categoryId === category.id
              );
              const suggestedAmount = categoryTotal
                ? Math.ceil(categoryTotal.total * 1.2)
                : 1000;

              return (
                <TouchableOpacity
                  key={category.id}
                  style={styles.suggestionItem}
                  onPress={() =>
                    router.push(
                      `/modal?type=budget&categoryId=${category.id}&amount=${suggestedAmount}&period=${period}`
                    )
                  }
                >
                  <View
                    style={[
                      styles.suggestionIcon,
                      { backgroundColor: category.color + "20" },
                    ]}
                  >
                    {React.createElement(category.icon, {
                      size: 20,
                      color: category.color,
                    })}
                  </View>
                  <View style={styles.suggestionContent}>
                    <Text style={styles.suggestionCategory}>
                      {category.name}
                    </Text>
                    <Text style={styles.suggestionAmount}>
                      Suggested: {user?.currency || "₦"}
                      {suggestedAmount.toLocaleString()}
                    </Text>
                  </View>
                  <Plus
                    size={16}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}
    </ScrollView>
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
  header: {
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  periodSelector: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 2,
  },
  periodButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  periodButtonActive: {
    backgroundColor: colors.primary,
  },
  periodButtonText: {
    fontSize: 14,
    color: colors.textLight,
  },
  periodButtonTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  budgetList: {
    padding: 16,
    paddingTop: 0,
  },
  emptyState: {
    padding: 24,
    backgroundColor: colors.card,
    borderRadius: 12,
    alignItems: "center",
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
  addBudgetButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addBudgetButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 16,
  },
  suggestionsSection: {
    padding: 16,
    marginTop: 8,
  },
  suggestionsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  suggestionsSubtitle: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 16,
  },
  suggestionsList: {
    gap: 8,
  },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
  },
  suggestionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionCategory: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  suggestionAmount: {
    fontSize: 14,
    color: colors.textLight,
  },
});
