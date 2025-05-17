import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { AlertTriangle } from "lucide-react-native";
import { colors } from "@/constants/colors";

type BrokeAlertProps = {
  threshold: number;
  balance: number;
  currency: string;
  onDismiss?: () => void;
};

export const BrokeAlert = ({
  threshold,
  balance,
  currency,
  onDismiss,
}: BrokeAlertProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <AlertTriangle
            size={24}
            color="#FFFFFF"
          />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>Broke Alert!</Text>
          <Text style={styles.message}>
            Your balance ({currency}
            {balance.toLocaleString()}) is below your alert threshold (
            {currency}
            {threshold.toLocaleString()}).
          </Text>
        </View>
      </View>
      {onDismiss && (
        <TouchableOpacity
          style={styles.dismissButton}
          onPress={onDismiss}
          activeOpacity={0.7}
        >
          <Text style={styles.dismissText}>Dismiss</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.danger,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    overflow: "hidden",
    shadowColor: colors.danger,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    flexDirection: "row",
    padding: 16,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  message: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
    lineHeight: 20,
  },
  dismissButton: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.2)",
    paddingVertical: 12,
    alignItems: "center",
  },
  dismissText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
});
