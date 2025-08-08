import { create } from "zustand";
import {
  doc,
  collection,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  writeBatch,
} from "firebase/firestore";
import { db, auth } from "../firebaseConfig";
import { useExpenseStore } from "./expenseStore";

type Budget = {
  id: string;
  categoryId: string;
  amount: number;
  period: "weekly" | "monthly";
  createdAt: string;
};

type BudgetState = {
  budgets: Budget[];
  addBudget: (budget: Omit<Budget, "id" | "createdAt">) => string;
  updateBudget: (
    id: string,
    updates: Partial<Omit<Budget, "id" | "createdAt">>
  ) => void;
  deleteBudget: (id: string) => void;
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
  reset: () => void;
};

export const useBudgetStore = create<BudgetState>((set, get) => {
  let unsubscribe: () => void;

  const initializeStore = (userId: string) => {
    const budgetsRef = collection(doc(db, "users", userId), "budgets");
    unsubscribe = onSnapshot(
      budgetsRef,
      (snapshot) => {
        const budgets: Budget[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Budget[];
        set({ budgets });
      },
      (error) => {
        console.error("Error fetching budgets:", error);
      }
    );
  };

  auth.onAuthStateChanged((user) => {
    if (user) {
      initializeStore(user.uid);
    } else {
      if (unsubscribe) unsubscribe();
      set({ budgets: [] });
    }
  });

  return {
    budgets: [],
    addBudget: async (budget) => {
      const user = auth.currentUser;
      if (!user) throw new Error("User not authenticated");

      const id = Date.now().toString();
      const newBudget = {
        ...budget,
        id,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, "users", user.uid, "budgets", id), newBudget);
      return id;
    },
    updateBudget: async (id, updates) => {
      const user = auth.currentUser;
      if (!user) return;

      await updateDoc(doc(db, "users", user.uid, "budgets", id), updates);
    },
    deleteBudget: async (id) => {
      const user = auth.currentUser;
      if (!user) return;

      await deleteDoc(doc(db, "users", user.uid, "budgets", id));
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
      const user = auth.currentUser;
      if (!user) return;

      const budgetsRef = collection(doc(db, "users", user.uid), "budgets");
      const snapshot = await getDocs(budgetsRef);
      const batch = writeBatch(db);
      snapshot.forEach((doc) => batch.delete(doc.ref));
      await batch.commit();
    },
  };
});
