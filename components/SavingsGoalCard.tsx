import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { colors } from "@/constants/colors";
import { useUserStore } from "@/stores/userStore";
import { PiggyBank } from "lucide-react-native";

type SavingsGoalCardProps = {
  current: number;
  target: number;
  onContribute?: () => void;
};

export const SavingsGoalCard = ({
  current,
  target,
  onContribute,
}: SavingsGoalCardProps) => {
  const { user } = useUserStore();
  const percentage = target > 0 ? Math.min((current / target) * 100, 100) : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <PiggyBank
            size={20}
            color={colors.success}
          />
        </View>
        <Text style={styles.title}>Savings Goal</Text>
      </View>

      <View style={styles.amountContainer}>
        <Text style={styles.saved}>
          {user?.currency || "₦"}
          {current.toLocaleString()}
        </Text>
        <Text style={styles.target}>
          of {user?.currency || "₦"}
          {target.toLocaleString()}
        </Text>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressBackground}>
          <View style={[styles.progressFill, { width: `${percentage}%` }]} />
        </View>
        <Text style={styles.progressText}>{Math.round(percentage)}%</Text>
      </View>

      {onContribute && (
        <TouchableOpacity
          style={styles.contributeButton}
          onPress={onContribute}
          activeOpacity={0.7}
        >
          <Text style={styles.contributeText}>Contribute</Text>
        </TouchableOpacity>
      )}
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.success + "20",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  amountContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 12,
  },
  saved: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginRight: 4,
  },
  target: {
    fontSize: 14,
    color: colors.textLight,
  },
  progressContainer: {
    marginBottom: 16,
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
    backgroundColor: colors.success,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: colors.textLight,
    textAlign: "right",
  },
  contributeButton: {
    backgroundColor: colors.success,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  contributeText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
});
