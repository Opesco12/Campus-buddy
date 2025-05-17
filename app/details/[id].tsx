import { colors } from "@/constants/colors";
import { Stack, useLocalSearchParams } from "expo-router";
import {
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const investments = [
  {
    id: "1",
    title: "Tony Elumelu Foundation Entrepreneurship Programme",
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
    title: "FGN Savings Bond",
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
    title: "MTN Foundation Scholarship Investment",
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
  {
    id: "4",
    title: "Nigerian Education Loan Fund (NELFUND)",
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
    title: "Sterling Bank EduFund",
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
    title: "Access Bank Advance for School Fees",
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
    title: "MPOWER Financing for International Students",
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

const Details = () => {
  const { id } = useLocalSearchParams();
  const item = investments.find((i) => i.id === id);

  if (!item) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Item not found</Text>
      </View>
    );
  }

  const handleLinkPress = async () => {
    const url = item.details.link;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      console.log(`Cannot open URL: ${url}`);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: item.title,
          headerTitleStyle: {
            fontWeight: "700",
          },
        }}
      />
      <View style={styles.content}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.text}>{item.details.description}</Text>
        <Text style={styles.sectionTitle}>Eligibility</Text>
        <Text style={styles.text}>{item.details.eligibility}</Text>
        <Text style={styles.sectionTitle}>Benefits</Text>
        <Text style={styles.text}>{item.details.benefits}</Text>
        <TouchableOpacity
          style={styles.linkButton}
          onPress={handleLinkPress}
        >
          <Text style={styles.linkButtonText}>Visit Provider</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  text: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  linkButton: {
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 8,
    marginTop: 24,
    alignItems: "center",
  },
  linkButtonText: {
    fontSize: 16,
    color: colors.white,
    fontWeight: "600",
  },
  errorText: {
    fontSize: 18,
    color: colors.text,
    textAlign: "center",
    marginTop: 20,
  },
});

export default Details;
