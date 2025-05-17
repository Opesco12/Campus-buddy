import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { create } from "zustand";
import { auth, db } from "../firebaseConfig"; // Adjust path to your firebaseConfig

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
  addIncome: (income: Omit<Income, "id" | "createdAt">) => string;
  updateIncome: (
    id: string,
    updates: Partial<Omit<Income, "id" | "createdAt">>
  ) => void;
  deleteIncome: (id: string) => void;
  addTransaction: (
    transaction: Omit<WalletTransaction, "id" | "date">
  ) => string;
  updateBalance: (amount: number) => void;
  adjustBalance: (adjustment: number, description: string) => void;
  updateSavingsGoal: (current: number, target: number) => void;
  contributeSavings: (amount: number) => void;
  isBrokeAlertTriggered: (threshold: number) => boolean;
  reset: () => void;
};

export const useWalletStore = create<WalletState>((set, get) => {
  let unsubscribeWallet: () => void;
  let unsubscribeTransactions: () => void;
  let unsubscribeIncomes: () => void;

  const initializeStore = (userId: string) => {
    const walletRef = doc(db, "users", userId, "wallets", "main");
    const transactionsRef = collection(walletRef, "transactions");
    const incomesRef = collection(doc(db, "users", userId), "incomes");

    unsubscribeWallet = onSnapshot(
      walletRef,
      (doc) => {
        if (doc.exists()) {
          const data = doc.data();
          set({
            balance: data.balance || 0,
            savingsGoal: data.savingsGoal || { current: 0, target: 0 },
          });
        } else {
          setDoc(walletRef, {
            balance: 0,
            savingsGoal: { current: 0, target: 0 },
          });
        }
      },
      (error) => {
        console.error("Error fetching wallet:", error);
      }
    );

    unsubscribeTransactions = onSnapshot(
      transactionsRef,
      (snapshot) => {
        const transactions: WalletTransaction[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as WalletTransaction[];
        set({ transactions });
      },
      (error) => {
        console.error("Error fetching transactions:", error);
      }
    );

    unsubscribeIncomes = onSnapshot(
      incomesRef,
      (snapshot) => {
        const incomes: Income[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Income[];
        set({ incomes });
      },
      (error) => {
        console.error("Error fetching incomes:", error);
      }
    );
  };

  auth.onAuthStateChanged((user) => {
    if (user) {
      initializeStore(user.uid);
    } else {
      if (unsubscribeWallet) unsubscribeWallet();
      if (unsubscribeTransactions) unsubscribeTransactions();
      if (unsubscribeIncomes) unsubscribeIncomes();
      set({
        balance: 0,
        transactions: [],
        incomes: [],
        savingsGoal: { current: 0, target: 0 },
      });
    }
  });

  return {
    balance: 0,
    transactions: [],
    incomes: [],
    savingsGoal: { current: 0, target: 0 },
    addIncome: async (income) => {
      const user = auth.currentUser;
      if (!user) throw new Error("User not authenticated");

      const id = Date.now().toString();
      const newIncome = {
        ...income,
        id,
        createdAt: new Date().toISOString(),
      };

      await setDoc(doc(db, "users", user.uid, "incomes", id), newIncome);
      await updateDoc(doc(db, "users", user.uid, "wallets", "main"), {
        balance: get().balance + income.amount,
      });

      get().addTransaction({
        type: "income",
        amount: income.amount,
        description: income.description || income.source,
        relatedId: id,
      });

      return id;
    },
    updateIncome: async (id, updates) => {
      const user = auth.currentUser;
      if (!user) return;

      const income = get().incomes.find((inc) => inc.id === id);
      if (!income) return;

      const amountDifference =
        updates.amount !== undefined ? updates.amount - income.amount : 0;

      await updateDoc(doc(db, "users", user.uid, "incomes", id), updates);
      if (amountDifference !== 0) {
        await updateDoc(doc(db, "users", user.uid, "wallets", "main"), {
          balance: get().balance + amountDifference,
        });

        const relatedTransaction = get().transactions.find(
          (t) => t.type === "income" && t.relatedId === id
        );

        if (relatedTransaction) {
          await updateDoc(
            doc(
              db,
              "users",
              user.uid,
              "wallets",
              "main",
              "transactions",
              relatedTransaction.id
            ),
            { amount: updates.amount || income.amount }
          );
        }
      }
    },
    deleteIncome: async (id) => {
      const user = auth.currentUser;
      if (!user) return;

      const income = get().incomes.find((inc) => inc.id === id);
      if (!income) return;

      await deleteDoc(doc(db, "users", user.uid, "incomes", id));
      await updateDoc(doc(db, "users", user.uid, "wallets", "main"), {
        balance: get().balance - income.amount,
      });

      const relatedTransaction = get().transactions.find(
        (t) => t.type === "income" && t.relatedId === id
      );
      if (relatedTransaction) {
        await deleteDoc(
          doc(
            db,
            "users",
            user.uid,
            "wallets",
            "main",
            "transactions",
            relatedTransaction.id
          )
        );
      }
    },
    addTransaction: async (transaction) => {
      const user = auth.currentUser;
      if (!user) throw new Error("User not authenticated");

      const id = Date.now().toString();
      const newTransaction = {
        ...transaction,
        id,
        date: new Date().toISOString(),
      };

      await setDoc(
        doc(db, "users", user.uid, "wallets", "main", "transactions", id),
        newTransaction
      );

      return id;
    },
    updateBalance: async (amount) => {
      const user = auth.currentUser;
      if (!user) return;

      await updateDoc(doc(db, "users", user.uid, "wallets", "main"), {
        balance: amount,
      });
    },
    adjustBalance: async (adjustment, description) => {
      const user = auth.currentUser;
      if (!user) return;

      await updateDoc(doc(db, "users", user.uid, "wallets", "main"), {
        balance: get().balance + adjustment,
      });

      get().addTransaction({
        type: "adjustment",
        amount: adjustment,
        description: description || "Manual adjustment",
      });
    },
    updateSavingsGoal: async (current, target) => {
      const user = auth.currentUser;
      if (!user) return;

      await updateDoc(doc(db, "users", user.uid, "wallets", "main"), {
        savingsGoal: { current, target },
      });
    },
    contributeSavings: async (amount) => {
      const user = auth.currentUser;
      if (!user) return;

      if (amount > get().balance) return;

      await updateDoc(doc(db, "users", user.uid, "wallets", "main"), {
        balance: get().balance - amount,
        "savingsGoal.current": get().savingsGoal.current + amount,
      });

      get().addTransaction({
        type: "adjustment",
        amount: -amount,
        description: "Contribution to savings goal",
      });
    },
    isBrokeAlertTriggered: (threshold) => {
      return get().balance <= threshold;
    },
    reset: async () => {
      const user = auth.currentUser;
      if (!user) return;

      const transactionsRef = collection(
        doc(db, "users", user.uid, "wallets", "main"),
        "transactions"
      );
      const incomesRef = collection(doc(db, "users", user.uid), "incomes");
      const batch = writeBatch(db);

      const transactionsSnapshot = await getDocs(transactionsRef);
      transactionsSnapshot.forEach((doc) => batch.delete(doc.ref));

      const incomesSnapshot = await getDocs(incomesRef);
      incomesSnapshot.forEach((doc) => batch.delete(doc.ref));

      batch.set(doc(db, "users", user.uid, "wallets", "main"), {
        balance: 0,
        savingsGoal: { current: 0, target: 0 },
      });

      await batch.commit();
    },
  };
});
