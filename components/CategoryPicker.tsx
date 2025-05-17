import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { colors } from "@/constants/colors";
import { expenseCategories, ExpenseCategory } from "@/constants/categories";

type CategoryPickerProps = {
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
};

export const CategoryPicker = ({
  selectedCategoryId,
  onSelectCategory,
}: CategoryPickerProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Category</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
      >
        {expenseCategories.map((category) => {
          const Icon = category.icon;
          const isSelected = category.id === selectedCategoryId;

          return (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryItem,
                isSelected && { borderColor: category.color },
              ]}
              onPress={() => onSelectCategory(category.id)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: category.color + "20" },
                ]}
              >
                <Icon
                  size={20}
                  color={category.color}
                />
              </View>
              <Text
                style={[
                  styles.categoryName,
                  isSelected && { color: category.color, fontWeight: "600" },
                ]}
                numberOfLines={1}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  categoriesContainer: {
    paddingHorizontal: 12,
  },
  categoryItem: {
    alignItems: "center",
    marginHorizontal: 4,
    width: 80,
    borderWidth: 2,
    borderColor: "transparent",
    borderRadius: 12,
    padding: 8,
    backgroundColor: colors.card,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    color: colors.textLight,
    textAlign: "center",
  },
});
