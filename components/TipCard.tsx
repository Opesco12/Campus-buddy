import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Info } from "lucide-react-native";
import { colors } from "@/constants/colors";

type TipCardProps = {
  tip: string;
};

export const TipCard = ({ tip }: TipCardProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Info
          size={20}
          color={colors.warning}
        />
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>Financial Tip</Text>
        <Text style={styles.tip}>{tip}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: colors.card,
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
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.warning + "20",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  tip: {
    fontSize: 14,
    color: colors.textLight,
    lineHeight: 20,
  },
});
