import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors } from "@/constants/colors";
import { getCategoryById } from "@/constants/categories";
import { useUserStore } from "@/stores/userStore";

type BudgetCardProps = {
  categoryId: string;
  amount: number;
  spent: number;
  remaining: number;
  percentage: number;
  onPress?: () => void;
};

export const BudgetCard = ({
  categoryId,
  amount,
  spent,
  remaining,
  percentage,
  onPress,
}: BudgetCardProps) => {
  const { user } = useUserStore();
  const category = getCategoryById(categoryId);
  const Icon = category.icon;

  // Determine progress bar color based on percentage
  const getProgressColor = () => {
    if (percentage >= 90) return colors.danger;
    if (percentage >= 70) return colors.warning;
    return colors.success;
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: category.color + "20" },
          ]}
        >
          <Icon
            size={20}
            color={category.color}
          />
        </View>
        <Text style={styles.title}>{category.name}</Text>
      </View>

      <View style={styles.budgetInfo}>
        <Text style={styles.amount}>
          {user?.currency || "₦"}
          {amount.toLocaleString()}
        </Text>
        <Text style={styles.remaining}>
          {remaining > 0
            ? `${user?.currency || "₦"}${remaining.toLocaleString()} left`
            : "Budget exceeded"}
        </Text>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressBackground}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.min(percentage, 100)}%`,
                backgroundColor: getProgressColor(),
              },
            ]}
          />
        </View>
        <Text style={styles.progressText}>{Math.round(percentage)}%</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  budgetInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  amount: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  remaining: {
    fontSize: 14,
    color: colors.textLight,
  },
  progressContainer: {
    marginTop: 4,
  },
  progressBackground: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 4,
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: colors.textLight,
    textAlign: "right",
  },
});
