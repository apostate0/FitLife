import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MealIdea, MealPlan } from '../constants/data';
import { COLORS, BORDER_RADIUS, FONTS, SPACING, SHADOWS } from '../constants/theme';
import { useApp } from '../context/AppContext';

interface MealIdeaCardProps {
  meal: MealIdea;
  onPress: () => void;
}

interface MealPlanCardProps {
  plan: MealPlan;
  onPress: () => void;
}

export function MealIdeaCard({ meal, onPress }: MealIdeaCardProps) {
  const { favoriteMeals, toggleFavoriteMeal } = useApp();
  const isFavorite = favoriteMeals.includes(meal.id);

  const getMealTypeColor = (type: string) => {
    switch (type) {
      case 'Breakfast':
        return '#FFB74D';
      case 'Lunch':
        return '#4CAF50';
      case 'Dinner':
        return '#7E57C2';
      case 'Snack':
        return '#26C6DA';
      default:
        return COLORS.primary;
    }
  };

  return (
    <TouchableOpacity 
      style={styles.mealCard} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Image source={{ uri: meal.image }} style={styles.mealImage} />
      <View style={styles.mealContent}>
        <View style={styles.mealHeader}>
          <View style={[styles.mealTypeBadge, { backgroundColor: getMealTypeColor(meal.type) }]}>
            <Text style={styles.mealTypeText}>{meal.type}</Text>
          </View>
          <TouchableOpacity onPress={() => toggleFavoriteMeal(meal.id)}>
            <Ionicons 
              name={isFavorite ? 'heart' : 'heart-outline'} 
              size={20} 
              color={isFavorite ? COLORS.accent : COLORS.textSecondary} 
            />
          </TouchableOpacity>
        </View>
        <Text style={styles.mealTitle}>{meal.title}</Text>
        <View style={styles.mealMeta}>
          <View style={styles.mealMetaItem}>
            <Ionicons name="flame-outline" size={14} color={COLORS.accent} />
            <Text style={styles.mealMetaText}>{meal.calories} cal</Text>
          </View>
          <View style={styles.mealMetaItem}>
            <Ionicons name="time-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.mealMetaText}>{meal.prepTime} min</Text>
          </View>
        </View>
        <View style={styles.macros}>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{meal.protein}g</Text>
            <Text style={styles.macroLabel}>Protein</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{meal.carbs}g</Text>
            <Text style={styles.macroLabel}>Carbs</Text>
          </View>
          <View style={styles.macroItem}>
            <Text style={styles.macroValue}>{meal.fat}g</Text>
            <Text style={styles.macroLabel}>Fat</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export function MealPlanCard({ plan, onPress }: MealPlanCardProps) {
  return (
    <TouchableOpacity 
      style={styles.planCard} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Image source={{ uri: plan.image }} style={styles.planImage} />
      <View style={styles.planOverlay}>
        <View style={styles.planContent}>
          <Text style={styles.planTitle}>{plan.title}</Text>
          <Text style={styles.planDescription} numberOfLines={2}>
            {plan.description}
          </Text>
          <View style={styles.planMeta}>
            <View style={styles.planMetaItem}>
              <Ionicons name="flame-outline" size={16} color={COLORS.accent} />
              <Text style={styles.planMetaText}>{plan.totalCalories} cal/day</Text>
            </View>
            <View style={styles.planMetaItem}>
              <Ionicons name="restaurant-outline" size={16} color={COLORS.textSecondary} />
              <Text style={styles.planMetaText}>{plan.meals.length} meals</Text>
            </View>
          </View>
          <View style={styles.planTags}>
            {plan.tags.slice(0, 2).map((tag, index) => (
              <View key={index} style={styles.planTag}>
                <Text style={styles.planTagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // Meal Idea Card
  mealCard: {
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    ...SHADOWS.medium,
  },
  mealImage: {
    width: '100%',
    height: 140,
  },
  mealContent: {
    padding: SPACING.md,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  mealTypeBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  mealTypeText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  mealTitle: {
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  mealMeta: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
  },
  mealMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.lg,
  },
  mealMetaText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginLeft: SPACING.xs,
  },
  macros: {
    flexDirection: 'row',
    backgroundColor: COLORS.backgroundTertiary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.sm,
  },
  macroItem: {
    flex: 1,
    alignItems: 'center',
  },
  macroValue: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
  },
  macroLabel: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  // Meal Plan Card
  planCard: {
    width: 260,
    height: 200,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    marginRight: SPACING.lg,
    ...SHADOWS.large,
  },
  planImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  planOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  planContent: {
    padding: SPACING.md,
  },
  planTitle: {
    color: COLORS.white,
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
  planDescription: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginTop: SPACING.xs,
    lineHeight: 18,
  },
  planMeta: {
    flexDirection: 'row',
    marginTop: SPACING.sm,
  },
  planMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  planMetaText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
    marginLeft: 4,
  },
  planTags: {
    flexDirection: 'row',
    marginTop: SPACING.sm,
  },
  planTag: {
    backgroundColor: 'rgba(108, 99, 255, 0.3)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.xs,
  },
  planTagText: {
    color: COLORS.primaryLight,
    fontSize: FONTS.sizes.xs,
  },
});
