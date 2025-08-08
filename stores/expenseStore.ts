import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { useUserStore } from "./userStore"; // Adjust path to your user store
import { useWalletStore } from "./walletStore";

type Expense = {
  id: string;
  amount: number;
  categoryId: string;
  description?: string;
  date: string;
  createdAt: string;
};

type DateRange = {
  startDate: string;
  endDate: string;
};

type TimeFrame = "day" | "week" | "month" | "year";

type ExpenseState = {
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, "id" | "createdAt">) => Promise<string>;
  updateExpense: (
    id: string,
    updates: Partial<Omit<Expense, "id" | "createdAt">>
  ) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  getExpensesByCategory: (categoryId: string) => Expense[];
  getExpensesByDateRange: (range: DateRange) => Expense[];
  getExpensesByTimeFrame: (timeFrame: TimeFrame) => Expense[];
  getTotalExpenses: (timeFrame?: TimeFrame) => number;
  getCategoryTotals: (
    timeFrame?: TimeFrame
  ) => { categoryId: string; total: number }[];
  reset: () => Promise<void>;
};

// AsyncStorage key, scoped by user email
const getExpensesKey = (email: string) => `expenses_${email}`;

export const useExpenseStore = create<ExpenseState>((set, get) => {
  // Initialize store by loading expenses from AsyncStorage
  const initializeStore = async () => {
    try {
      const user = useUserStore.getState().user;
      if (!user || !user.email) {
        set({ expenses: [] });
        return;
      }

      const expensesKey = getExpensesKey(user.email);
      const expensesJson = await AsyncStorage.getItem(expensesKey);
      set({
        expenses: expensesJson ? JSON.parse(expensesJson) : [],
      });
    } catch (error) {
      console.error("Error initializing expense store:", error);
    }
  };

  // Call initializeStore when store is created
  initializeStore();

  return {
    expenses: [],
    addExpense: async (expense) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) throw new Error("User not authenticated");

      const id = Date.now().toString();
      const newExpense = {
        ...expense,
        id,
        createdAt: new Date().toISOString(),
      };

      try {
        const expensesKey = getExpensesKey(user.email);
        const expenses = get().expenses;
        await AsyncStorage.setItem(
          expensesKey,
          JSON.stringify([...expenses, newExpense])
        );
        set({ expenses: [...expenses, newExpense] });

        await useWalletStore
          .getState()
          .adjustBalance(
            -expense.amount,
            `Expense: ${expense.description || "No description"}`
          );

        return id;
      } catch (error) {
        console.error("Error adding expense:", error);
        return "";
      }
    },
    updateExpense: async (id, updates) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) return;

      try {
        const expensesKey = getExpensesKey(user.email);
        const expenses = get().expenses;
        const expense = expenses.find((exp) => exp.id === id);
        if (!expense) return;

        const amountDifference =
          updates.amount !== undefined ? updates.amount - expense.amount : 0;
        const updatedExpense = { ...expense, ...updates };
        const updatedExpenses = expenses.map((exp) =>
          exp.id === id ? updatedExpense : exp
        );

        await AsyncStorage.setItem(
          expensesKey,
          JSON.stringify(updatedExpenses)
        );
        set({ expenses: updatedExpenses });

        if (amountDifference !== 0) {
          await useWalletStore
            .getState()
            .adjustBalance(
              -amountDifference,
              `Updated expense: ${
                updates.description || expense.description || "No description"
              }`
            );
        }
      } catch (error) {
        console.error("Error updating expense:", error);
      }
    },
    deleteExpense: async (id) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) return;

      try {
        const expensesKey = getExpensesKey(user.email);
        const expenses = get().expenses;
        const expense = expenses.find((exp) => exp.id === id);
        if (!expense) return;

        const updatedExpenses = expenses.filter((exp) => exp.id !== id);
        await AsyncStorage.setItem(
          expensesKey,
          JSON.stringify(updatedExpenses)
        );
        set({ expenses: updatedExpenses });

        await useWalletStore
          .getState()
          .adjustBalance(
            expense.amount,
            `Deleted expense: ${expense.description || "No description"}`
          );
      } catch (error) {
        console.error("Error deleting expense:", error);
      }
    },
    getExpensesByCategory: (categoryId) => {
      return get().expenses.filter(
        (expense) => expense.categoryId === categoryId
      );
    },
    getExpensesByDateRange: (range) => {
      const { startDate, endDate } = range;
      return get().expenses.filter((expense) => {
        const expenseDate = new Date(expense.date);
        return (
          expenseDate >= new Date(startDate) && expenseDate <= new Date(endDate)
        );
      });
    },
    getExpensesByTimeFrame: (timeFrame) => {
      const now = new Date();
      let startDate = new Date();

      switch (timeFrame) {
        case "day":
          startDate.setHours(0, 0, 0, 0);
          break;
        case "week":
          startDate.setDate(now.getDate() - now.getDay());
          startDate.setHours(0, 0, 0, 0);
          break;
        case "month":
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case "year":
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        default:
          startDate = new Date(0);
      }

      return get().expenses.filter((expense) => {
        const expenseDate = new Date(expense.date);
        return expenseDate >= startDate && expenseDate <= now;
      });
    },
    getTotalExpenses: (timeFrame) => {
      const expenses = timeFrame
        ? get().getExpensesByTimeFrame(timeFrame)
        : get().expenses;
      return expenses.reduce((total, expense) => total + expense.amount, 0);
    },
    getCategoryTotals: (timeFrame) => {
      const expenses = timeFrame
        ? get().getExpensesByTimeFrame(timeFrame)
        : get().expenses;
      const categoryTotals: { [key: string]: number } = {};

      expenses.forEach((expense) => {
        if (!categoryTotals[expense?.categoryId]) {
          categoryTotals[expense?.categoryId] = 0;
        }
        categoryTotals[expense?.categoryId] += expense.amount;
      });

      return Object.entries(categoryTotals).map(([categoryId, total]) => ({
        categoryId,
        total,
      }));
    },
    reset: async () => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) return;

      try {
        const expensesKey = getExpensesKey(user.email);
        await AsyncStorage.setItem(expensesKey, JSON.stringify([]));
        set({ expenses: [] });
      } catch (error) {
        console.error("Error resetting expenses:", error);
      }
    },
  };
});
