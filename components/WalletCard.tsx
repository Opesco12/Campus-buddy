import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Plus, ArrowDown } from "lucide-react-native";
import { colors } from "@/constants/colors";
import { useUserStore } from "@/stores/userStore";

type WalletCardProps = {
  balance: number;
  onAddIncome?: () => void;
  onAddExpense?: () => void;
};

export const WalletCard = ({
  balance,
  onAddIncome,
  onAddExpense,
}: WalletCardProps) => {
  const { user } = useUserStore();

  return (
    <LinearGradient
      colors={[colors.primary, "#3A5A8C"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.content}>
        <Text style={styles.label}>Current Balance</Text>
        <Text style={styles.balance}>
          {user?.currency || "₦"}
          {balance.toLocaleString()}
        </Text>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={onAddIncome}
            activeOpacity={0.8}
          >
            <View style={styles.actionIcon}>
              <Plus
                size={18}
                color={colors.primary}
              />
            </View>
            <Text style={styles.actionText}>Add Income</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={onAddExpense}
            activeOpacity={0.8}
          >
            <View style={styles.actionIcon}>
              <ArrowDown
                size={18}
                color={colors.primary}
              />
            </View>
            <Text style={styles.actionText}>Add Expense</Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: "hidden",
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  content: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: 4,
  },
  balance: {
    fontSize: 32,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 20,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    flex: 0.48,
  },
  actionIcon: {
    backgroundColor: "#FFFFFF",
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  actionText: {
    color: "#FFFFFF",
    fontWeight: "500",
    fontSize: 13,
  },
});
