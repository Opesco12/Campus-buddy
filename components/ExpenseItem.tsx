import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Expense } from "@/types";
import { getCategoryById } from "@/constants/categories";
import { colors } from "@/constants/colors";
import { useUserStore } from "@/stores/userStore";
import { formatDate } from "@/utils/dateUtils";

type ExpenseItemProps = {
  expense: Expense;
  onPress?: () => void;
};

export const ExpenseItem = ({ expense, onPress }: ExpenseItemProps) => {
  const { user } = useUserStore();
  const category = getCategoryById(expense.categoryId);
  const Icon = category.icon;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.7}
    >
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
      <View style={styles.detailsContainer}>
        <Text
          style={styles.title}
          numberOfLines={1}
        >
          {expense.description || category.name}
        </Text>
        <Text style={styles.date}>{formatDate(expense.date)}</Text>
      </View>
      <Text style={styles.amount}>
        {user?.currency || "₦"}
        {expense.amount.toLocaleString()}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: colors.background,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  detailsContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: colors.textLight,
  },
  amount: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.danger,
  },
});
