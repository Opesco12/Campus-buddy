import { colors } from "@/constants/colors";
import { useBudgetStore } from "@/stores/budgetStore";
import { useExpenseStore } from "@/stores/expenseStore";
import { useUserStore } from "@/stores/userStore";
import { useWalletStore } from "@/stores/walletStore";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { StatusBar } from "react-native";
import { ErrorBoundary } from "./error-boundary";

export const unstable_settings = {
  initialRouteName: "index",
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    ...FontAwesome.font,
  });

  const { user, isOnboarded, isAuthenticated, setUser } = useUserStore();
  const { addExpense } = useExpenseStore();
  const { addBudget } = useBudgetStore();
  const { addIncome, updateBalance, updateSavingsGoal } = useWalletStore();

  useEffect(() => {
    if (error) {
      console.error(error);
      throw error;
    }
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  useEffect(() => {
    if (loaded) {
      // Check if we need to initialize with mock data
      // if (user === null) {
      //   // Initialize with mock data
      //   initializeWithMockData(
      //     setUser,
      //     addExpense,
      //     addBudget,
      //     addIncome,
      //     updateBalance,
      //     updateSavingsGoal
      //   );
      // }
    }
  }, [loaded, user]);

  if (!loaded) {
    return null;
  }

  return (
    <ErrorBoundary>
      <StatusBar
        barStyle={"light-content"}
        backgroundColor={colors.primary}
      />
      <RootLayoutNav />
    </ErrorBoundary>
  );
}

function RootLayoutNav() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="login"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="register"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="(tabs)"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="modal"
        options={{ presentation: "modal" }}
      />
      <Stack.Screen
        name="onboarding"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}
