import AsyncStorage from "@react-native-async-storage/async-storage";

export const financialTips = [
  "Create a weekly meal plan to avoid impulse food purchases.",
  "Use student discounts whenever possible - always ask if they are available.",
  "Buy used textbooks or rent them instead of buying new ones.",
  "Track every expense, no matter how small - they add up quickly.",
  "Set aside a small emergency fund for unexpected expenses.",
  "Look for campus jobs that work with your class schedule.",
  "Use the campus library for free access to books and resources.",
  "Share subscriptions like Netflix or Spotify with roommates.",
  "Cook meals with friends to split grocery costs.",
  "Use public transportation or walk instead of using ride-sharing services.",
  "Take advantage of free campus events for entertainment.",
  "Buy in bulk for non-perishable items you use regularly.",
  "Use a reusable water bottle instead of buying bottled water.",
  "Look for student housing with utilities included.",
  "Apply for scholarships every semester - even small ones help.",
  "Use campus computer labs instead of buying expensive software.",
  "Start building credit responsibly with a student credit card.",
  "Set up automatic transfers to a savings account.",
  "Use cash for discretionary spending to avoid overspending.",
  "Take advantage of free campus resources like tutoring and gym access.",
];

export const getRandomTip = async (): Promise<string> => {
  try {
    // Retrieve stored tip and timestamp from AsyncStorage
    const storedData = await AsyncStorage.getItem("financialTip");
    const currentTime = Date.now();
    const twelveHours = 12 * 60 * 60 * 1000; // 12 hours in milliseconds

    if (storedData) {
      const { tip, timestamp } = JSON.parse(storedData);

      // Check if 12 hours have passed since the last tip
      if (currentTime - timestamp < twelveHours) {
        return tip;
      }
    }

    // Generate a new tip if no stored tip or 12 hours have passed
    const randomIndex = Math.floor(Math.random() * financialTips.length);
    const newTip = financialTips[randomIndex];

    // Store the new tip and current timestamp
    await AsyncStorage.setItem(
      "financialTip",
      JSON.stringify({ tip: newTip, timestamp: currentTime })
    );

    return newTip;
  } catch (error) {
    console.error("Error accessing AsyncStorage:", error);
    // Fallback: Return a random tip without storage
    const randomIndex = Math.floor(Math.random() * financialTips.length);
    return financialTips[randomIndex];
  }
};
