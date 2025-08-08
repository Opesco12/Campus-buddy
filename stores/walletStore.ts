import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { useUserStore } from "./userStore";

type WalletTransaction = {
  id: string;
  type: "income" | "expense" | "adjustment";
  amount: number;
  description: string;
  date: string;
  relatedId?: string;
};

type Income = {
  id: string;
  amount: number;
  source: string;
  description?: string;
  createdAt: string;
};

type WalletState = {
  balance: number;
  transactions: WalletTransaction[];
  incomes: Income[];
  savingsGoal: {
    current: number;
    target: number;
  };
  addIncome: (income: Omit<Income, "id" | "createdAt">) => Promise<string>;
  updateIncome: (
    id: string,
    updates: Partial<Omit<Income, "id" | "createdAt">>
  ) => Promise<void>;
  deleteIncome: (id: string) => Promise<void>;
  addTransaction: (
    transaction: Omit<WalletTransaction, "id" | "date">
  ) => Promise<string>;
  updateBalance: (amount: number) => Promise<void>;
  adjustBalance: (adjustment: number, description: string) => Promise<void>;
  updateSavingsGoal: (current: number, target: number) => Promise<void>;
  contributeSavings: (amount: number) => Promise<void>;
  isBrokeAlertTriggered: (threshold: number) => boolean;
  reset: () => Promise<void>;
};

// AsyncStorage keys, scoped by user email
const getWalletKey = (email: string) => `wallet_${email}`;
const getTransactionsKey = (email: string) => `transactions_${email}`;
const getIncomesKey = (email: string) => `incomes_${email}`;

export const useWalletStore = create<WalletState>((set, get) => {
  // Initialize store by loading data from AsyncStorage
  const initializeStore = async () => {
    try {
      const user = useUserStore.getState().user;
      if (!user || !user.email) {
        set({
          balance: 0,
          transactions: [],
          incomes: [],
          savingsGoal: { current: 0, target: 0 },
        });
        return;
      }

      const walletKey = getWalletKey(user.email);
      const transactionsKey = getTransactionsKey(user.email);
      const incomesKey = getIncomesKey(user.email);

      const walletJson = await AsyncStorage.getItem(walletKey);
      const transactionsJson = await AsyncStorage.getItem(transactionsKey);
      const incomesJson = await AsyncStorage.getItem(incomesKey);

      set({
        balance: walletJson ? JSON.parse(walletJson).balance || 0 : 0,
        savingsGoal: walletJson
          ? JSON.parse(walletJson).savingsGoal || { current: 0, target: 0 }
          : { current: 0, target: 0 },
        transactions: transactionsJson ? JSON.parse(transactionsJson) : [],
        incomes: incomesJson ? JSON.parse(incomesJson) : [],
      });
    } catch (error) {
      console.error("Error initializing wallet store:", error);
    }
  };

  // Call initializeStore when store is created
  initializeStore();

  return {
    balance: 0,
    transactions: [],
    incomes: [],
    savingsGoal: { current: 0, target: 0 },
    addIncome: async (income) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) throw new Error("User not authenticated");

      const id = Date.now().toString();
      const newIncome = {
        ...income,
        id,
        createdAt: new Date().toISOString(),
      };

      try {
        const incomesKey = getIncomesKey(user.email);
        const walletKey = getWalletKey(user.email);
        const incomes = get().incomes;
        const wallet = {
          balance: get().balance + income.amount,
          savingsGoal: get().savingsGoal,
        };

        await AsyncStorage.setItem(
          incomesKey,
          JSON.stringify([...incomes, newIncome])
        );
        await AsyncStorage.setItem(walletKey, JSON.stringify(wallet));
        set({
          incomes: [...incomes, newIncome],
          balance: wallet.balance,
        });

        const transactionId = await get().addTransaction({
          type: "income",
          amount: income.amount,
          description: income.description || income.source,
          relatedId: id,
        });

        return id;
      } catch (error) {
        console.error("Error adding income:", error);
        return "";
      }
    },
    updateIncome: async (id, updates) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) return;

      try {
        const incomesKey = getIncomesKey(user.email);
        const walletKey = getWalletKey(user.email);
        const incomes = get().incomes;
        const income = incomes.find((inc) => inc.id === id);
        if (!income) return;

        const amountDifference =
          updates.amount !== undefined ? updates.amount - income.amount : 0;
        const updatedIncome = { ...income, ...updates };
        const updatedIncomes = incomes.map((inc) =>
          inc.id === id ? updatedIncome : inc
        );
        const wallet = {
          balance: get().balance + amountDifference,
          savingsGoal: get().savingsGoal,
        };

        await AsyncStorage.setItem(incomesKey, JSON.stringify(updatedIncomes));
        await AsyncStorage.setItem(walletKey, JSON.stringify(wallet));
        set({
          incomes: updatedIncomes,
          balance: wallet.balance,
        });

        const relatedTransaction = get().transactions.find(
          (t) => t.type === "income" && t.relatedId === id
        );
        if (relatedTransaction && updates.amount !== undefined) {
          const transactionsKey = getTransactionsKey(user.email);
          const transactions = get().transactions;
          const updatedTransactions = transactions.map((t) =>
            t.id === relatedTransaction.id
              ? { ...t, amount: updates.amount || income.amount }
              : t
          );
          await AsyncStorage.setItem(
            transactionsKey,
            JSON.stringify(updatedTransactions)
          );
          set({ transactions: updatedTransactions });
        }
      } catch (error) {
        console.error("Error updating income:", error);
      }
    },
    deleteIncome: async (id) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) return;

      try {
        const incomesKey = getIncomesKey(user.email);
        const walletKey = getWalletKey(user.email);
        const transactionsKey = getTransactionsKey(user.email);
        const incomes = get().incomes;
        const income = incomes.find((inc) => inc.id === id);
        if (!income) return;

        const updatedIncomes = incomes.filter((inc) => inc.id !== id);
        const wallet = {
          balance: get().balance - income.amount,
          savingsGoal: get().savingsGoal,
        };

        await AsyncStorage.setItem(incomesKey, JSON.stringify(updatedIncomes));
        await AsyncStorage.setItem(walletKey, JSON.stringify(wallet));

        const relatedTransaction = get().transactions.find(
          (t) => t.type === "income" && t.relatedId === id
        );
        let updatedTransactions = get().transactions;
        if (relatedTransaction) {
          updatedTransactions = updatedTransactions.filter(
            (t) => t.id !== relatedTransaction.id
          );
          await AsyncStorage.setItem(
            transactionsKey,
            JSON.stringify(updatedTransactions)
          );
        }

        set({
          incomes: updatedIncomes,
          balance: wallet.balance,
          transactions: updatedTransactions,
        });
      } catch (error) {
        console.error("Error deleting income:", error);
      }
    },
    addTransaction: async (transaction) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) throw new Error("User not authenticated");

      const id = Date.now().toString();
      const newTransaction = {
        ...transaction,
        id,
        date: new Date().toISOString(),
      };

      try {
        const transactionsKey = getTransactionsKey(user.email);
        const transactions = get().transactions;
        await AsyncStorage.setItem(
          transactionsKey,
          JSON.stringify([...transactions, newTransaction])
        );
        set({ transactions: [...transactions, newTransaction] });
        return id;
      } catch (error) {
        console.error("Error adding transaction:", error);
        return "";
      }
    },
    updateBalance: async (amount) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) return;

      try {
        const walletKey = getWalletKey(user.email);
        const wallet = {
          balance: amount,
          savingsGoal: get().savingsGoal,
        };
        await AsyncStorage.setItem(walletKey, JSON.stringify(wallet));
        set({ balance: amount });
      } catch (error) {
        console.error("Error updating balance:", error);
      }
    },
    adjustBalance: async (adjustment, description) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) return;

      try {
        const walletKey = getWalletKey(user.email);
        const wallet = {
          balance: get().balance + adjustment,
          savingsGoal: get().savingsGoal,
        };
        await AsyncStorage.setItem(walletKey, JSON.stringify(wallet));
        set({ balance: wallet.balance });

        await get().addTransaction({
          type: "adjustment",
          amount: adjustment,
          description: description || "Manual adjustment",
        });
      } catch (error) {
        console.error("Error adjusting balance:", error);
      }
    },
    updateSavingsGoal: async (current, target) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) return;

      try {
        const walletKey = getWalletKey(user.email);
        const wallet = {
          balance: get().balance,
          savingsGoal: { current, target },
        };
        await AsyncStorage.setItem(walletKey, JSON.stringify(wallet));
        set({ savingsGoal: { current, target } });
      } catch (error) {
        console.error("Error updating savings goal:", error);
      }
    },
    contributeSavings: async (amount) => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) return;

      if (amount > get().balance) return;

      try {
        const walletKey = getWalletKey(user.email);
        const wallet = {
          balance: get().balance - amount,
          savingsGoal: {
            current: get().savingsGoal.current + amount,
            target: get().savingsGoal.target,
          },
        };
        await AsyncStorage.setItem(walletKey, JSON.stringify(wallet));
        set({
          balance: wallet.balance,
          savingsGoal: wallet.savingsGoal,
        });

        await get().addTransaction({
          type: "adjustment",
          amount: -amount,
          description: "Contribution to savings goal",
        });
      } catch (error) {
        console.error("Error contributing to savings:", error);
      }
    },
    isBrokeAlertTriggered: (threshold) => {
      return get().balance <= threshold;
    },
    reset: async () => {
      const user = useUserStore.getState().user;
      if (!user || !user.email) return;

      try {
        const walletKey = getWalletKey(user.email);
        const transactionsKey = getTransactionsKey(user.email);
        const incomesKey = getIncomesKey(user.email);
        const wallet = {
          balance: 0,
          savingsGoal: { current: 0, target: 0 },
        };

        await AsyncStorage.setItem(walletKey, JSON.stringify(wallet));
        await AsyncStorage.setItem(transactionsKey, JSON.stringify([]));
        await AsyncStorage.setItem(incomesKey, JSON.stringify([]));
        set({
          balance: 0,
          transactions: [],
          incomes: [],
          savingsGoal: { current: 0, target: 0 },
        });
      } catch (error) {
        console.error("Error resetting wallet:", error);
      }
    },
  };
});
