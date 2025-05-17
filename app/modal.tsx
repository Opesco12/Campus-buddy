import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { Stack, useLocalSearchParams, router } from "expo-router";
import { useUserStore } from "@/stores/userStore";
import { useExpenseStore } from "@/stores/expenseStore";
import { useBudgetStore } from "@/stores/budgetStore";
import { useWalletStore } from "@/stores/walletStore";
import { CategoryPicker } from "@/components/CategoryPicker";
import { colors } from "@/constants/colors";
import { expenseCategories, getCategoryById } from "@/constants/categories";
import { Trash2 } from "lucide-react-native";

export default function ModalScreen() {
  const params = useLocalSearchParams();
  const {
    type,
    id,
    categoryId: initialCategoryId,
    amount: initialAmount,
    period: initialPeriod,
  } = params;

  const { user, updateUser } = useUserStore();
  const { expenses, addExpense, updateExpense, deleteExpense } =
    useExpenseStore();
  const {
    budgets,
    addBudget,
    updateBudget,
    deleteBudget,
    getBudgetByCategory,
  } = useBudgetStore();
  const {
    addIncome,
    updateIncome,
    deleteIncome,
    incomes,
    adjustBalance,
    updateSavingsGoal,
    contributeSavings,
  } = useWalletStore();

  // Form state
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState(
    (initialCategoryId as string) || expenseCategories[0].id
  );
  const [source, setSource] = useState("");
  const [budgetPeriod, setBudgetPeriod] = useState<"weekly" | "monthly">(
    (initialPeriod as "weekly" | "monthly") || "monthly"
  );
  const [currency, setCurrency] = useState(user?.currency || "₦");
  const [savingsGoalAmount, setSavingsGoalAmount] = useState("");
  const [savingsFrequency, setSavingsFrequency] = useState<
    "daily" | "weekly" | "monthly"
  >(user?.savingsGoalFrequency || "weekly");
  const [brokeThreshold, setBrokeThreshold] = useState("");
  const [contributionAmount, setContributionAmount] = useState("");

  // Determine modal type and title
  const modalType = (type as string) || "expense";
  let modalTitle = "Add Expense";

  switch (modalType) {
    case "income":
      modalTitle = id ? "Edit Income" : "Add Income";
      break;
    case "budget":
      modalTitle = id ? "Edit Budget" : "Add Budget";
      break;
    case "savings":
      modalTitle = "Contribute to Savings";
      break;
    case "savings-goal":
      modalTitle = "Update Savings Goal";
      break;
    case "broke-alert":
      modalTitle = "Update Broke Alert";
      break;
    case "currency":
      modalTitle = "Change Currency";
      break;
    default:
      modalTitle = id ? "Edit Expense" : "Add Expense";
  }

  // Load existing data if editing
  useEffect(() => {
    if (id) {
      if (modalType === "income" || !modalType) {
        const income = incomes.find((inc) => inc.id === id);
        if (income) {
          setAmount(income.amount.toString());
          setDescription(income.description);
          setSource(income.source);
        }
      } else if (modalType === "budget") {
        const budget = budgets.find((b) => b.id === id);
        if (budget) {
          setAmount(budget.amount.toString());
          setCategoryId(budget.categoryId);
          setBudgetPeriod(budget.period);
        }
      } else {
        const expense = expenses.find((exp) => exp.id === id);
        if (expense) {
          setAmount(expense.amount.toString());
          setDescription(expense.description);
          setCategoryId(expense.categoryId);
        }
      }
    } else if (initialAmount) {
      setAmount(initialAmount as string);
    }

    if (modalType === "savings-goal" && user) {
      setSavingsGoalAmount(user.savingsGoalAmount.toString());
      setSavingsFrequency(user.savingsGoalFrequency);
    } else if (modalType === "broke-alert" && user) {
      setBrokeThreshold(user.brokeAlertThreshold.toString());
    }
  }, [id, modalType, expenses, budgets, incomes, user, initialAmount]);

  const handleSave = () => {
    if (modalType === "income") {
      if (!amount || !source) {
        Alert.alert("Error", "Please enter an amount and source");
        return;
      }

      if (id) {
        updateIncome(id as string, {
          amount: Number(amount),
          source,
          description,
          date: new Date().toISOString(),
        });
      } else {
        addIncome({
          amount: Number(amount),
          source,
          description,
          date: new Date().toISOString(),
        });
      }
    } else if (modalType === "budget") {
      if (!amount || !categoryId) {
        Alert.alert("Error", "Please enter an amount and select a category");
        return;
      }

      // Check if budget already exists for this category
      const existingBudget = getBudgetByCategory(categoryId);
      if (existingBudget && existingBudget.id !== id) {
        Alert.alert(
          "Budget Exists",
          "A budget for this category already exists. Would you like to update it?",
          [
            {
              text: "Cancel",
              style: "cancel",
            },
            {
              text: "Update",
              onPress: () => {
                updateBudget(existingBudget.id, {
                  amount: Number(amount),
                  period: budgetPeriod,
                });
                router.back();
              },
            },
          ]
        );
        return;
      }

      if (id) {
        updateBudget(id as string, {
          amount: Number(amount),
          categoryId,
          period: budgetPeriod,
        });
      } else {
        addBudget({
          amount: Number(amount),
          categoryId,
          period: budgetPeriod,
        });
      }
    } else if (modalType === "savings") {
      if (!contributionAmount) {
        Alert.alert("Error", "Please enter an amount to contribute");
        return;
      }

      contributeSavings(Number(contributionAmount));
    } else if (modalType === "savings-goal") {
      if (!savingsGoalAmount) {
        Alert.alert("Error", "Please enter a savings goal amount");
        return;
      }

      updateUser({
        savingsGoalAmount: Number(savingsGoalAmount),
        savingsGoalFrequency: savingsFrequency,
      });
    } else if (modalType === "broke-alert") {
      if (!brokeThreshold) {
        Alert.alert("Error", "Please enter a threshold amount");
        return;
      }

      updateUser({
        brokeAlertThreshold: Number(brokeThreshold),
      });
    } else if (modalType === "currency") {
      updateUser({
        currency,
      });
    } else {
      // Expense
      if (!amount || !categoryId) {
        Alert.alert("Error", "Please enter an amount and select a category");
        return;
      }

      if (id) {
        updateExpense(id as string, {
          amount: Number(amount),
          categoryId,
          description,
          date: new Date().toISOString(),
        });
      } else {
        const expenseId = addExpense({
          amount: Number(amount),
          categoryId,
          description,
          date: new Date().toISOString(),
        });

        // Deduct from wallet balance
        adjustBalance(
          -Number(amount),
          description || getCategoryById(categoryId).name
        );
      }
    }

    router.back();
  };

  const handleDelete = () => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this item?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            if (modalType === "income" && id) {
              deleteIncome(id as string);
            } else if (modalType === "budget" && id) {
              deleteBudget(id as string);
            } else if (id) {
              deleteExpense(id as string);
            }
            router.back();
          },
        },
      ]
    );
  };

  const renderForm = () => {
    switch (modalType) {
      case "income":
        return (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Amount</Text>
              <View style={styles.currencyInputContainer}>
                <Text style={styles.currencyPrefix}>
                  {user?.currency || "₦"}
                </Text>
                <TextInput
                  style={styles.currencyInput}
                  value={amount}
                  onChangeText={setAmount}
                  placeholder="0"
                  placeholderTextColor={colors.textLight}
                  keyboardType="numeric"
                  autoFocus
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Source</Text>
              <TextInput
                style={styles.input}
                value={source}
                onChangeText={setSource}
                placeholder="e.g., Allowance, Side Gig, Gift"
                placeholderTextColor={colors.textLight}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description (Optional)</Text>
              <TextInput
                style={styles.input}
                value={description}
                onChangeText={setDescription}
                placeholder="Add notes about this income"
                placeholderTextColor={colors.textLight}
                multiline
              />
            </View>
          </>
        );

      case "budget":
        return (
          <>
            <CategoryPicker
              selectedCategoryId={categoryId}
              onSelectCategory={setCategoryId}
            />

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Budget Amount</Text>
              <View style={styles.currencyInputContainer}>
                <Text style={styles.currencyPrefix}>
                  {user?.currency || "₦"}
                </Text>
                <TextInput
                  style={styles.currencyInput}
                  value={amount}
                  onChangeText={setAmount}
                  placeholder="0"
                  placeholderTextColor={colors.textLight}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Budget Period</Text>
              <View style={styles.periodSelector}>
                <TouchableOpacity
                  style={[
                    styles.periodButton,
                    budgetPeriod === "weekly" && styles.periodButtonActive,
                  ]}
                  onPress={() => setBudgetPeriod("weekly")}
                >
                  <Text
                    style={[
                      styles.periodButtonText,
                      budgetPeriod === "weekly" &&
                        styles.periodButtonTextActive,
                    ]}
                  >
                    Weekly
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.periodButton,
                    budgetPeriod === "monthly" && styles.periodButtonActive,
                  ]}
                  onPress={() => setBudgetPeriod("monthly")}
                >
                  <Text
                    style={[
                      styles.periodButtonText,
                      budgetPeriod === "monthly" &&
                        styles.periodButtonTextActive,
                    ]}
                  >
                    Monthly
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </>
        );

      case "savings":
        return (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Contribution Amount</Text>
              <View style={styles.currencyInputContainer}>
                <Text style={styles.currencyPrefix}>
                  {user?.currency || "₦"}
                </Text>
                <TextInput
                  style={styles.currencyInput}
                  value={contributionAmount}
                  onChangeText={setContributionAmount}
                  placeholder="0"
                  placeholderTextColor={colors.textLight}
                  keyboardType="numeric"
                  autoFocus
                />
              </View>
            </View>

            <Text style={styles.helperText}>
              This amount will be deducted from your wallet balance and added to
              your savings goal.
            </Text>
          </>
        );

      case "savings-goal":
        return (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Savings Goal Amount</Text>
              <View style={styles.currencyInputContainer}>
                <Text style={styles.currencyPrefix}>
                  {user?.currency || "₦"}
                </Text>
                <TextInput
                  style={styles.currencyInput}
                  value={savingsGoalAmount}
                  onChangeText={setSavingsGoalAmount}
                  placeholder="0"
                  placeholderTextColor={colors.textLight}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Savings Frequency</Text>
              <View style={styles.frequencySelector}>
                {[
                  { value: "daily", label: "Daily" },
                  { value: "weekly", label: "Weekly" },
                  { value: "monthly", label: "Monthly" },
                ].map((freq) => (
                  <TouchableOpacity
                    key={freq.value}
                    style={[
                      styles.frequencyOption,
                      savingsFrequency === freq.value &&
                        styles.frequencyOptionSelected,
                    ]}
                    onPress={() => setSavingsFrequency(freq.value as any)}
                  >
                    <Text
                      style={[
                        styles.frequencyText,
                        savingsFrequency === freq.value &&
                          styles.frequencyTextSelected,
                      ]}
                    >
                      {freq.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </>
        );

      case "broke-alert":
        return (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Broke Alert Threshold</Text>
              <View style={styles.currencyInputContainer}>
                <Text style={styles.currencyPrefix}>
                  {user?.currency || "₦"}
                </Text>
                <TextInput
                  style={styles.currencyInput}
                  value={brokeThreshold}
                  onChangeText={setBrokeThreshold}
                  placeholder="0"
                  placeholderTextColor={colors.textLight}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <Text style={styles.helperText}>
              You will receive an alert when your wallet balance falls below
              this amount.
            </Text>
          </>
        );

      case "currency":
        return (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Select Currency</Text>
              <View style={styles.currencySelector}>
                {["₦", "$", "£", "€"].map((curr) => (
                  <TouchableOpacity
                    key={curr}
                    style={[
                      styles.currencyOption,
                      currency === curr && styles.currencyOptionSelected,
                    ]}
                    onPress={() => setCurrency(curr)}
                  >
                    <Text
                      style={[
                        styles.currencyText,
                        currency === curr && styles.currencyTextSelected,
                      ]}
                    >
                      {curr}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </>
        );

      default:
        // Expense form
        return (
          <>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Amount</Text>
              <View style={styles.currencyInputContainer}>
                <Text style={styles.currencyPrefix}>
                  {user?.currency || "₦"}
                </Text>
                <TextInput
                  style={styles.currencyInput}
                  value={amount}
                  onChangeText={setAmount}
                  placeholder="0"
                  placeholderTextColor={colors.textLight}
                  keyboardType="numeric"
                  autoFocus
                />
              </View>
            </View>

            <CategoryPicker
              selectedCategoryId={categoryId}
              onSelectCategory={setCategoryId}
            />

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Description (Optional)</Text>
              <TextInput
                style={styles.input}
                value={description}
                onChangeText={setDescription}
                placeholder="What did you spend on?"
                placeholderTextColor={colors.textLight}
                multiline
              />
            </View>
          </>
        );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
    >
      <Stack.Screen
        options={{
          title: modalTitle,
          headerRight: () =>
            id ? (
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={handleDelete}
              >
                <Trash2
                  size={20}
                  color={colors.danger}
                />
              </TouchableOpacity>
            ) : null,
        }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderForm()}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.back()}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
        >
          <Text style={styles.saveButtonText}>Save</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  deleteButton: {
    padding: 8,
    marginRight: 8,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 48,
  },
  currencyInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  currencyPrefix: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
    paddingHorizontal: 12,
  },
  currencyInput: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    color: colors.text,
  },
  periodSelector: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 6,
  },
  periodButtonActive: {
    backgroundColor: colors.primary,
  },
  periodButtonText: {
    fontSize: 16,
    color: colors.textLight,
  },
  periodButtonTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  helperText: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 16,
    lineHeight: 20,
  },
  currencySelector: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  currencyOption: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    backgroundColor: colors.card,
    alignItems: "center",
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  currencyOptionSelected: {
    backgroundColor: colors.primary + "20",
    borderColor: colors.primary,
  },
  currencyText: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.textLight,
  },
  currencyTextSelected: {
    color: colors.primary,
  },
  frequencySelector: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  frequencyOption: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.card,
    alignItems: "center",
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  frequencyOptionSelected: {
    backgroundColor: colors.primary + "20",
    borderColor: colors.primary,
  },
  frequencyText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textLight,
  },
  frequencyTextSelected: {
    color: colors.primary,
  },
  footer: {
    flexDirection: "row",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  cancelButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    backgroundColor: colors.card,
    alignItems: "center",
    marginRight: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  saveButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: "center",
    marginLeft: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
