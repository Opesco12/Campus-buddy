import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, router } from "expo-router";
import { colors } from "@/constants/colors";
import { useUserStore } from "@/stores/userStore";
import { useWalletStore } from "@/stores/walletStore";

export default function OnboardingScreen() {
  const { setUser, completeOnboarding } = useUserStore();
  const { updateBalance } = useWalletStore();

  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [school, setSchool] = useState("");
  const [currency, setCurrency] = useState("₦");
  const [initialBalance, setInitialBalance] = useState("");
  const [savingsGoal, setSavingsGoal] = useState("");
  const [savingsFrequency, setSavingsFrequency] = useState<
    "daily" | "weekly" | "monthly"
  >("weekly");
  const [brokeThreshold, setBrokeThreshold] = useState("");

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      completeSetup();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const completeSetup = () => {
    // Create user profile
    setUser({
      name,
      email,
      school,
      currency,
      savingsGoalFrequency: savingsFrequency,
      savingsGoalAmount: Number(savingsGoal) || 1000,
      brokeAlertThreshold: Number(brokeThreshold) || 500,
      notificationsEnabled: true,
      onboarded: true,
    });

    // Set initial wallet balance
    updateBalance(Number(initialBalance) || 0);

    // Complete onboarding
    completeOnboarding();

    // Navigate to main app
    router.replace("/(tabs)");
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Welcome to Campus Buddy</Text>
            <Text style={styles.stepDescription}>
              Let's set up your profile to help you manage your finances better.
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Your Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
                placeholderTextColor={colors.textLight}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email (optional)</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor={colors.textLight}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>School/University</Text>
              <TextInput
                style={styles.input}
                value={school}
                onChangeText={setSchool}
                placeholder="Enter your school name"
                placeholderTextColor={colors.textLight}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Preferred Currency</Text>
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
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Set Up Your Wallet</Text>
            <Text style={styles.stepDescription}>
              Let's configure your wallet and savings goals.
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Initial Balance</Text>
              <View style={styles.currencyInputContainer}>
                <Text style={styles.currencyPrefix}>{currency}</Text>
                <TextInput
                  style={styles.currencyInput}
                  value={initialBalance}
                  onChangeText={setInitialBalance}
                  placeholder="0"
                  placeholderTextColor={colors.textLight}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Savings Goal Amount</Text>
              <View style={styles.currencyInputContainer}>
                <Text style={styles.currencyPrefix}>{currency}</Text>
                <TextInput
                  style={styles.currencyInput}
                  value={savingsGoal}
                  onChangeText={setSavingsGoal}
                  placeholder="1000"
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
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Final Settings</Text>
            <Text style={styles.stepDescription}>
              Just a few more settings to personalize your experience.
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Broke Alert Threshold</Text>
              <Text style={styles.inputDescription}>
                Get alerted when your balance falls below this amount
              </Text>
              <View style={styles.currencyInputContainer}>
                <Text style={styles.currencyPrefix}>{currency}</Text>
                <TextInput
                  style={styles.currencyInput}
                  value={brokeThreshold}
                  onChangeText={setBrokeThreshold}
                  placeholder="500"
                  placeholderTextColor={colors.textLight}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.finalMessage}>
              <Text style={styles.finalTitle}>You're all set!</Text>
              <Text style={styles.finalDescription}>
                Tap "Get Started" to begin tracking your finances with Campus
                Buddy.
              </Text>
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.stepIndicator}>
              {[1, 2, 3].map((i) => (
                <View
                  key={i}
                  style={[
                    styles.stepDot,
                    i === step && styles.stepDotActive,
                    i < step && styles.stepDotCompleted,
                  ]}
                />
              ))}
            </View>
          </View>

          {renderStep()}

          <View style={styles.navigation}>
            {step > 1 && (
              <TouchableOpacity
                style={styles.backButton}
                onPress={handleBack}
              >
                <Text style={styles.backButtonText}>Back</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.nextButton, { flex: step === 1 ? 1 : 0.48 }]}
              onPress={handleNext}
              disabled={step === 1 && !name}
            >
              <Text style={styles.nextButtonText}>
                {step === 3 ? "Get Started" : "Next"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: "center",
    marginVertical: 20,
  },
  stepIndicator: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.border,
    marginHorizontal: 4,
  },
  stepDotActive: {
    backgroundColor: colors.primary,
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  stepDotCompleted: {
    backgroundColor: colors.success,
  },
  stepContainer: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 16,
    color: colors.textLight,
    marginBottom: 24,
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
  inputDescription: {
    fontSize: 14,
    color: colors.textLight,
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
  },
  currencySelector: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  currencyOption: {
    flex: 1,
    padding: 12,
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
    fontSize: 18,
    fontWeight: "600",
    color: colors.textLight,
  },
  currencyTextSelected: {
    color: colors.primary,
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
  finalMessage: {
    marginTop: 20,
    alignItems: "center",
    padding: 20,
    backgroundColor: colors.card,
    borderRadius: 12,
  },
  finalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  finalDescription: {
    fontSize: 16,
    color: colors.textLight,
    textAlign: "center",
  },
  navigation: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  backButton: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: colors.card,
    flex: 0.48,
    alignItems: "center",
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  nextButton: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: "center",
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
