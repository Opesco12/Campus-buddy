import { colors } from "@/constants/colors";
import { useBudgetStore } from "@/stores/budgetStore";
import { useExpenseStore } from "@/stores/expenseStore";
import { useUserStore } from "@/stores/userStore";
import { useWalletStore } from "@/stores/walletStore";
import { Stack, router } from "expo-router";
import {
  AlertTriangle,
  ChevronRight,
  LogOut,
  PiggyBank,
  Settings,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProfileScreen() {
  const { user, updateUser, reset: resetUser, logout } = useUserStore();
  const { reset: resetWallet } = useWalletStore();
  const { reset: resetExpenses } = useExpenseStore();
  const { reset: resetBudgets } = useBudgetStore();

  const [notificationsEnabled, setNotificationsEnabled] = useState(
    user?.notificationsEnabled || false
  );

  const handleToggleNotifications = (value: boolean) => {
    setNotificationsEnabled(value);
    if (user) {
      updateUser({ notificationsEnabled: value });
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out? Your data will remain on this device.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Log Out",
          style: "destructive",
          onPress: () => {
            logout();
            router.replace("/");
          },
        },
      ]
    );
  };

  const handleResetData = () => {
    Alert.alert(
      "Reset All Data",
      "This will delete all your expenses, budgets, and settings. This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            resetUser();
            resetWallet();
            resetExpenses();
            resetBudgets();
            router.replace("/");
          },
        },
      ]
    );
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Stack.Screen
        options={{
          title: "Profile",
        }}
      />

      <View style={styles.header}>
        <View style={styles.profileInitials}>
          <Text style={styles.initialsText}>
            {user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()}
          </Text>
        </View>
        <Text style={styles.profileName}>{user.name}</Text>
        <Text style={styles.profileSchool}>{user.school}</Text>
      </View>

      {/* <TipCard tip={getRandomTip()} /> */}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>

        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => router.push("/modal?type=savings-goal")}
        >
          <View style={styles.settingIcon}>
            <PiggyBank
              size={20}
              color={colors.success}
            />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>Savings Goal</Text>
            <Text style={styles.settingDescription}>
              {user.currency}
              {user.savingsGoalAmount.toLocaleString()}{" "}
              {user.savingsGoalFrequency}
            </Text>
          </View>
          <ChevronRight
            size={20}
            color={colors.textLight}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => router.push("/modal?type=broke-alert")}
        >
          <View style={styles.settingIcon}>
            <AlertTriangle
              size={20}
              color={colors.warning}
            />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>Broke Alert Threshold</Text>
            <Text style={styles.settingDescription}>
              {user.currency}
              {user.brokeAlertThreshold.toLocaleString()}
            </Text>
          </View>
          <ChevronRight
            size={20}
            color={colors.textLight}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => router.push("/modal?type=currency")}
        >
          <View style={styles.settingIcon}>
            <Settings
              size={20}
              color={colors.textLight}
            />
          </View>
          <View style={styles.settingContent}>
            <Text style={styles.settingTitle}>Currency</Text>
            <Text style={styles.settingDescription}>{user.currency}</Text>
          </View>
          <ChevronRight
            size={20}
            color={colors.textLight}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <LogOut
            size={20}
            color={colors.text}
          />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    alignItems: "center",
    padding: 24,
  },
  profileInitials: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  initialsText: {
    fontSize: 32,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  profileName: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 4,
  },
  profileSchool: {
    fontSize: 16,
    color: colors.textLight,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: colors.textLight,
  },
  actions: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginLeft: 8,
  },
  resetButton: {
    alignItems: "center",
    padding: 16,
  },
  resetText: {
    fontSize: 14,
    color: colors.danger,
  },
  version: {
    textAlign: "center",
    fontSize: 12,
    color: colors.textLight,
    marginTop: 8,
    marginBottom: 24,
  },
});
