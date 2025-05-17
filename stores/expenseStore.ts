import { create } from "zustand";
import {
  doc,
  collection,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  getDocs,
} from "firebase/firestore";
import { db, auth } from "../firebaseConfig"; // Adjust path to your firebaseConfig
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
  addExpense: (expense: Omit<Expense, "id" | "createdAt">) => string;
  updateExpense: (
    id: string,
    updates: Partial<Omit<Expense, "id" | "createdAt">>
  ) => void;
  deleteExpense: (id: string) => void;
  getExpensesByCategory: (categoryId: string) => Expense[];
  getExpensesByDateRange: (range: DateRange) => Expense[];
  getExpensesByTimeFrame: (timeFrame: TimeFrame) => Expense[];
  getTotalExpenses: (timeFrame?: TimeFrame) => number;
  getCategoryTotals: (
    timeFrame?: TimeFrame
  ) => { categoryId: string; total: number }[];
  reset: () => void;
};

export const useExpenseStore = create<ExpenseState>((set, get) => {
  let unsubscribe: () => void;

  const initializeStore = (userId: string) => {
    const expensesRef = collection(doc(db, "users", userId), "expenses");
    unsubscribe = onSnapshot(
      expensesRef,
      (snapshot) => {
        const expenses: Expense[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Expense[];
        set({ expenses });
      },
      (error) => {
        console.error("Error fetching expenses:", error);
      }
    );
  };

  auth.onAuthStateChanged((user) => {
    if (user) {
      initializeStore(user.uid);
    } else {
      if (unsubscribe) unsubscribe();
      set({ expenses: [] });
    }
  });

  return {
    expenses: [],
    addExpense: async (expense) => {
      const user = auth.currentUser;
      if (!user) throw new Error("User not authenticated");

      const id = Date.now().toString();
      const newExpense = {
        ...expense,
        id,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, "users", user.uid, "expenses", id), newExpense);

      useWalletStore
        .getState()
        .adjustBalance(
          -expense.amount,
          `Expense: ${expense.description || "No description"}`
        );

      return id;
    },
    updateExpense: async (id, updates) => {
      const user = auth.currentUser;
      if (!user) return;

      const expense = get().expenses.find((exp) => exp.id === id);
      if (!expense) return;

      const amountDifference =
        updates.amount !== undefined ? updates.amount - expense.amount : 0;

      await updateDoc(doc(db, "users", user.uid, "expenses", id), updates);

      if (amountDifference !== 0) {
        useWalletStore
          .getState()
          .adjustBalance(
            -amountDifference,
            `Updated expense: ${
              updates.description || expense.description || "No description"
            }`
          );
      }
    },
    deleteExpense: async (id) => {
      const user = auth.currentUser;
      if (!user) return;

      const expense = get().expenses.find((exp) => exp.id === id);
      if (!expense) return;

      await deleteDoc(doc(db, "users", user.uid, "expenses", id));

      useWalletStore
        .getState()
        .adjustBalance(
          expense.amount,
          `Deleted expense: ${expense.description || "No description"}`
        );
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
      const user = auth.currentUser;
      if (!user) return;

      const expensesRef = collection(doc(db, "users", user.uid), "expenses");
      const snapshot = await getDocs(expensesRef);
      const batch = writeBatch(db);
      snapshot.forEach((doc) => batch.delete(doc.ref));
      await batch.commit();
    },
  };
});
