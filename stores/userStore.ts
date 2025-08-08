import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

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
  ) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  reset: () => Promise<void>;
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

// AsyncStorage keys
const USER_KEY = "current_user";
const USERS_KEY = "all_users";

export const useUserStore = create<UserState>((set, get) => {
  // Initialize store by loading current user from AsyncStorage
  const initializeStore = async () => {
    try {
      const userJson = await AsyncStorage.getItem(USER_KEY);
      const usersJson = await AsyncStorage.getItem(USERS_KEY);
      set({
        user: userJson ? JSON.parse(userJson) : null,
        users: usersJson ? JSON.parse(usersJson) : [],
      });
    } catch (error) {
      console.error("Error initializing store:", error);
    }
  };

  // Call initializeStore when store is created
  initializeStore();

  return {
    user: null,
    users: [],
    setUser: async (user) => {
      try {
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
        set({ user });
      } catch (error) {
        console.error("Error setting user:", error);
      }
    },
    updateUser: async (updates) => {
      try {
        const currentUser = get().user;
        if (!currentUser) return;

        const updatedUser = { ...currentUser, ...updates };
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
        set({ user: updatedUser });

        // Update users array if email exists
        const users = get().users;
        const updatedUsers = users.map((u) =>
          u.email === currentUser.email ? { ...u, ...updates } : u
        );
        await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
        set({ users: updatedUsers });
      } catch (error) {
        console.error("Error updating user:", error);
      }
    },
    completeOnboarding: async () => {
      try {
        const currentUser = get().user;
        if (!currentUser) return;

        const updatedUser = { ...currentUser, onboarded: true };
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
        set({ user: updatedUser });

        // Update users array
        const users = get().users;
        const updatedUsers = users.map((u) =>
          u.email === currentUser.email ? { ...u, onboarded: true } : u
        );
        await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
        set({ users: updatedUsers });
      } catch (error) {
        console.error("Error completing onboarding:", error);
      }
    },
    isOnboarded: () => !!get().user?.onboarded,
    isAuthenticated: () => !!get().user,
    register: async (name, email, school, password) => {
      try {
        const usersJson = await AsyncStorage.getItem(USERS_KEY);
        const users: UserWithPassword[] = usersJson ? JSON.parse(usersJson) : [];

        // Check if email already exists
        if (users.some((u) => u.email === email)) {
          console.error("Email already registered");
          return false;
        }

        const newUser: User = {
          ...DEFAULT_USER,
          name,
          email,
          school,
        };
        const newUserWithPassword: UserWithPassword = { ...newUser, password };

        // Save to users array
        const updatedUsers = [...users, newUserWithPassword];
        await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

        // Set as current user
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser));
        set({ user: newUser, users: updatedUsers });
        return true;
      } catch (error) {
        console.error("Registration error:", error);
        return false;
      }
    },
    login: async (email, password) => {
      try {
        const usersJson = await AsyncStorage.getItem(USERS_KEY);
        const users: UserWithPassword[] = usersJson ? JSON.parse(usersJson) : [];

        const user = users.find((u) => u.email === email && u.password === password);
        if (!user) {
          console.error("Invalid email or password");
          return false;
        }

        // Set current user (without password)
        const { password: _, ...userWithoutPassword } = user;
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(userWithoutPassword));
        set({ user: userWithoutPassword });
        return true;
      } catch (error) {
        console.error("Login error:", error);
        return false;
      }
    },
    logout: async () => {
      try {
        await AsyncStorage.removeItem(USER_KEY);
        set({ user: null });
      } catch (error) {
        console.error("Logout error:", error);
      }
    },
    reset: async () => {
      try {
        const currentUser = get().user;
        if (!currentUser) return;

        const resetUser = { ...DEFAULT_USER, email: currentUser.email, name: currentUser.name, school: currentUser.school };
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(resetUser));
        set({ user: resetUser });

        // Update users array
        const users = get().users;
        const updatedUsers = users.map((u) =>
          u.email === currentUser.email ? { ...u, ...resetUser } : u
        );
        await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
        set({ users: updatedUsers });
      } catch (error) {
        console.error("Reset error:", error);
      }
    },
  };
});