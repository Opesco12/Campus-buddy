import { colors } from "@/constants/colors";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const investments = [
  {
    id: "1",
    type: "investment",
    title: "Tony Elumelu Foundation Entrepreneurship Programme",
    description:
      "Grants and mentorship for students with innovative business ideas.",
    details: {
      description:
        "The Tony Elumelu Foundation offers up to $5,000 in seed funding, training, and mentorship for young entrepreneurs, including students with viable business ideas.",
      eligibility: "Nigerian students with a business idea or startup.",
      benefits:
        "Non-repayable grant, access to mentorship, and networking opportunities.",
      link: "https://www.tonyelumelufoundation.org/entrepreneurship-programme",
    },
  },
  {
    id: "2",
    type: "investment",
    title: "FGN Savings Bond",
    description:
      "A low-risk investment option to lend money to the Nigerian government.",
    details: {
      description:
        "FGN Savings Bonds allow students to invest as little as ₦5,000 with tenors of 2–3 years and interest rates around 13% annually.",
      eligibility:
        "Open to all Nigerians, including students with small savings.",
      benefits:
        "Safe, government-backed investment suitable for students with limited capital.",
      link: "https://www.dmo.gov.ng/fgn-bonds",
    },
  },
  {
    id: "3",
    type: "investment",
    title: "MTN Foundation Scholarship Investment",
    description:
      "Invest stipends from scholarships in low-risk securities like treasury bills.",
    details: {
      description:
        "The MTN Foundation provides scholarships for STEM students, including stipends that can be invested in short-term, low-risk securities.",
      eligibility:
        "Nigerian students in accredited tertiary institutions studying STEM fields.",
      benefits:
        "Financial support with investable stipends for future returns.",
      link: "https://www.mtnonline.com/scholarships/",
    },
  },
];

const loans = [
  {
    id: "4",
    type: "loan",
    title: "Nigerian Education Loan Fund (NELFUND)",
    description: "Federal government loan for tertiary education students.",
    details: {
      description:
        "NELFUND offers up to ₦500,000 per session for tuition and other expenses, with a grace period post-graduation.",
      eligibility:
        "Students in accredited public universities, polytechnics, or colleges of education.",
      benefits: "Low-interest, flexible repayment, no collateral required.",
      link: "https://www.nelf.gov.ng",
    },
  },
  {
    id: "5",
    type: "loan",
    title: "Sterling Bank EduFund",
    description: "Loan to cover tuition, books, and educational materials.",
    details: {
      description:
        "EduFund provides loans for educational expenses, disbursed to the student’s account or directly to the institution.",
      eligibility:
        "Nigerian students or their guardians with proof of admission.",
      benefits: "Quick access to funds, tailored for educational purposes.",
      link: "https://www.sterling.ng/edufund",
    },
  },
  {
    id: "6",
    type: "loan",
    title: "Access Bank Advance for School Fees",
    description: "Short-term loan for school fees across educational levels.",
    details: {
      description:
        "Offers up to ₦5 million at 18% interest, repayable over 4–6 months, for primary, secondary, or tertiary education.",
      eligibility:
        "Students or guardians with a school fee bill, valid ID, and utility bill; non-Access customers need a guarantor.",
      benefits: "Fast approval, covers a range of educational levels.",
      link: "https://www.accessbankplc.com/personal-banking/loans",
    },
  },
  {
    id: "7",
    type: "loan",
    title: "MPOWER Financing for International Students",
    description:
      "Private loans for Nigerian students studying in the U.S. or Canada.",
    details: {
      description:
        "Loans between $2,001 and $100,000 with 10-year repayment terms, no cosigner or collateral required.",
      eligibility:
        "Graduate students admitted to 400+ supported schools in the U.S. or Canada.",
      benefits: "Supports international education, flexible terms.",
      link: "https://www.mpowerfinancing.com",
    },
  },
];

const Investments = () => {
  const [activeTab, setActiveTab] = useState<"investment" | "loans">(
    "investment"
  );
  const router = useRouter();

  const data = activeTab === "investment" ? investments : loans;

  const renderCard = ({ item }: { item: (typeof investments)[0] }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/details/${item.id}`)}
    >
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text
        style={styles.cardDescription}
        numberOfLines={2}
      >
        {item.description}
      </Text>
      <Text style={styles.cardButton}>View Details</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <Stack.Screen
        options={{
          title: "Investments and Loans",
          headerTitleStyle: {
            fontWeight: "700",
          },
        }}
      />
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "investment" && styles.activeTab]}
          onPress={() => setActiveTab("investment")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "investment" && styles.activeTabText,
            ]}
          >
            Investment
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "loans" && styles.activeTab]}
          onPress={() => setActiveTab("loans")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "loans" && styles.activeTabText,
            ]}
          >
            Loans
          </Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={data}
        renderItem={renderCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tabContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginHorizontal: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  activeTabText: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: "600",
  },
  listContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.1,
    // shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  cardButton: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: "600",
    textAlign: "right",
  },
});

export default Investments;
