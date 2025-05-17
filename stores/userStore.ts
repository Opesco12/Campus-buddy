import { create } from "zustand";
import { doc, setDoc, getDoc, updateDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../firebaseConfig"; // Adjust path to your firebaseConfig
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

type User = {
  name: string;
  email: string;
  school: string;
  currency: string;
  savingsGoalFrequency: "daily" | "weekly" | "monthly";
  savingsGoalAmount: number;
  brokeAlertThreshold: number;
  notificationsEnabled: boolean;
  onboarded: boolean;
};

type UserState = {
  user: User | null;
  users: UserWithPassword[];
  setUser: (user: User) => void;
  updateUser: (updates: Partial<User>) => void;
  completeOnboarding: () => void;
  isOnboarded: () => boolean;
  isAuthenticated: () => boolean;
  register: (
    name: string,
    email: string,
    school: string,
    password: string
  ) => boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  reset: () => void;
};

type UserWithPassword = User & { password: string };

const DEFAULT_USER: User = {
  name: "",
  email: "",
  school: "",
  currency: "₦",
  savingsGoalFrequency: "weekly",
  savingsGoalAmount: 1000,
  brokeAlertThreshold: 500,
  notificationsEnabled: true,
  onboarded: false,
};

export const useUserStore = create<UserState>((set, get) => {
  let unsubscribe: () => void;

  const initializeStore = (userId: string) => {
    const userRef = doc(db, "users", userId);
    unsubscribe = onSnapshot(
      userRef,
      (doc) => {
        if (doc.exists()) {
          set({ user: doc.data() as User });
        } else {
          set({ user: null });
        }
      },
      (error) => {
        console.error("Error fetching user:", error);
      }
    );
  };

  auth.onAuthStateChanged((user) => {
    if (user) {
      initializeStore(user.uid);
    } else {
      if (unsubscribe) unsubscribe();
      set({ user: null, users: [] });
    }
  });

  return {
    user: null,
    users: [], // No longer needed with Firebase Auth, kept for compatibility
    setUser: async (user) => {
      const authUser = auth.currentUser;
      if (!authUser) return;

      await setDoc(doc(db, "users", authUser.uid), user);
    },
    updateUser: async (updates) => {
      const authUser = auth.currentUser;
      if (!authUser) return;

      await updateDoc(doc(db, "users", authUser.uid), updates);
    },
    completeOnboarding: async () => {
      const authUser = auth.currentUser;
      if (!authUser) return;

      await updateDoc(doc(db, "users", authUser.uid), { onboarded: true });
    },
    isOnboarded: () => !!get().user?.onboarded,
    isAuthenticated: () => !!auth.currentUser,
    register: async (name, email, school, password) => {
      try {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );
        const user = userCredential.user;

        const newUser: User = {
          ...DEFAULT_USER,
          name,
          email,
          school,
        };

        await setDoc(doc(db, "users", user.uid), newUser);
        return true;
      } catch (error) {
        console.error("Registration error:", error);
        return false;
      }
    },
    login: async (email, password) => {
      try {
        await signInWithEmailAndPassword(auth, email, password);
        return true;
      } catch (error) {
        console.error("Login error:", error);
        return false;
      }
    },
    logout: async () => {
      await signOut(auth);
    },
    reset: async () => {
      const authUser = auth.currentUser;
      if (!authUser) return;

      await setDoc(doc(db, "users", authUser.uid), DEFAULT_USER);
    },
  };
});
