import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { useExpenseStore } from "./expenseStore";
import { useUserStore } from "./userStore";

type Budget = {
  id: string;
  categoryId: string;
  amount: number;
  period: "weekly" | "monthly";
  createdAt: string;
};

type BudgetState = {
  budgets: Budget[];
  addBudget: (budget: Omit<Budget, "id" | "createdAt">) => Promise<string>;
  updateBudget: (
    id: string,
    updates: Partial<Omit<Budget, "id" | "createdAt">>
  ) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  getBudgetByCategory: (categoryId: string) => Budget | undefined;
  getBudgetProgress: (budgetId: string) => {
    spent: number;
    remaining: number;
    percentage: number;
  };
  getAllBudgetProgress: () => {
    categoryId: string;
    budgetId: string;
    amount: number;
    spent: number;
    remaining: number;
    percentage: number;
  }[];
  reset: () => Promise<void>;
};

// AsyncStorage key, scoped by user email
const getBudgetsKey = (email: string) => `budgets_${email}`;

export const useBudgetStore = create<BudgetState>((set, get) => {
  // Initialize store by loading budgets from AsyncStorage
  const initializeStore = async () => {
    try {
      const user = useUserStore.getState().user;
      if (!user || !user.email) {
        set({ budgets: [] });
        return;
      }

      const budgetsKey = getBudgetsKey(user.email);
      const budgetsJson = await AsyncStorage.getItem(budgetsKey);
      set({
        budgets: budgetsJson ? JSON.parse(budgetsJson) : [],
      });
    } catch (error) {
      console.error("Error initializing budget store:", error);
    }
  };

  // Call initializeStore when store is created
  initializeStore();

  return {
    budgets: [],
    addBudget: async (budget) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) throw new Error("User not authenticated");

      const id = Date.now().toString();
      const newBudget = {
        ...budget,
        id,
        createdAt: new Date().toISOString(),
      };

      try {
        const budgetsKey = getBudgetsKey(user.email);
        const budgets = get().budgets;
        await AsyncStorage.setItem(
          budgetsKey,
          JSON.stringify([...budgets, newBudget])
        );
        set({ budgets: [...budgets, newBudget] });
        return id;
      } catch (error) {
        console.error("Error adding budget:", error);
        return "";
      }
    },
    updateBudget: async (id, updates) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) return;

      try {
        const budgetsKey = getBudgetsKey(user.email);
        const budgets = get().budgets;
        const budget = budgets.find((b) => b.id === id);
        if (!budget) return;

        const updatedBudget = { ...budget, ...updates };
        const updatedBudgets = budgets.map((b) =>
          b.id === id ? updatedBudget : b
        );

        await AsyncStorage.setItem(budgetsKey, JSON.stringify(updatedBudgets));
        set({ budgets: updatedBudgets });
      } catch (error) {
        console.error("Error updating budget:", error);
      }
    },
    deleteBudget: async (id) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) return;

      try {
        const budgetsKey = getBudgetsKey(user.email);
        const budgets = get().budgets;
        const updatedBudgets = budgets.filter((b) => b.id !== id);

        await AsyncStorage.setItem(budgetsKey, JSON.stringify(updatedBudgets));
        set({ budgets: updatedBudgets });
      } catch (error) {
        console.error("Error deleting budget:", error);
      }
    },
    getBudgetByCategory: (categoryId) => {
      return get().budgets.find((budget) => budget.categoryId === categoryId);
    },
    getBudgetProgress: (budgetId) => {
      const budget = get().budgets.find((b) => b.id === budgetId);
      if (!budget) {
        return { spent: 0, remaining: 0, percentage: 0 };
      }

      const now = new Date();
      let startDate: Date;

      if (budget.period === "weekly") {
        startDate = new Date(now);
        startDate.setDate(now.getDate() - now.getDay());
        startDate.setHours(0, 0, 0, 0);
      } else if (budget.period === "monthly") {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      } else {
        // Fallback for unexpected period values
        console.error(`Invalid budget period: ${budget.period}`);
        return { spent: 0, remaining: 0, percentage: 0 };
      }

      // Validate startDate
      if (isNaN(startDate.getTime())) {
        console.error(`Invalid startDate for budget ${budgetId}: ${startDate}`);
        return { spent: 0, remaining: 0, percentage: 0 };
      }

      const expenses = useExpenseStore.getState().getExpensesByDateRange({
        startDate: startDate.toISOString(),
        endDate: now.toISOString(),
      });

      const spent = expenses
        .filter((expense) => expense.categoryId === budget.categoryId)
        .reduce((total, expense) => total + expense.amount, 0);

      const remaining = Math.max(0, budget.amount - spent);
      const percentage = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

      return { spent, remaining, percentage: Math.min(percentage, 100) };
    },
    getAllBudgetProgress: () => {
      return get().budgets.map((budget) => {
        const { spent, remaining, percentage } = get().getBudgetProgress(
          budget.id
        );
        return {
          categoryId: budget.categoryId,
          budgetId: budget.id,
          amount: budget.amount,
          spent,
          remaining,
          percentage,
        };
      });
    },
    reset: async () => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) return;

      try {
        const budgetsKey = getBudgetsKey(user.email);
        await AsyncStorage.setItem(budgetsKey, JSON.stringify([]));
        set({ budgets: [] });
      } catch (error) {
        console.error("Error resetting budgets:", error);
      }
    },
  };
});
