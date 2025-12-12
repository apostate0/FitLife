import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { MEAL_PLANS, MEAL_IDEAS, MealIdea } from '../constants/data';
import { MealIdeaCard, MealPlanCard } from '../components/MealCard';

type MealType = 'All' | 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export default function NutritionScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'plans' | 'ideas'>('plans');
  const [selectedMealType, setSelectedMealType] = useState<MealType>('All');

  const mealTypes: MealType[] = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack'];

  const filteredMealIdeas = selectedMealType === 'All' 
    ? MEAL_IDEAS 
    : MEAL_IDEAS.filter(meal => meal.type === selectedMealType);

  const renderMealPlans = () => (
    <View style={styles.content}>
      <Text style={styles.sectionTitle}>Featured Meal Plans</Text>
      <Text style={styles.sectionSubtitle}>
        Complete nutrition plans tailored to your goals
      </Text>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.plansScroll}
      >
        {MEAL_PLANS.map((plan) => (
          <MealPlanCard
            key={plan.id}
            plan={plan}
            onPress={() => {}}
          />
        ))}
      </ScrollView>

      <View style={styles.nutritionTips}>
        <Text style={styles.tipsTitle}>Nutrition Tips</Text>
        <View style={styles.tipCard}>
          <View style={styles.tipIcon}>
            <Ionicons name="water" size={24} color={COLORS.primary} />
          </View>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>Stay Hydrated</Text>
            <Text style={styles.tipText}>
              Drink at least 8 glasses of water daily for optimal performance
            </Text>
          </View>
        </View>
        <View style={styles.tipCard}>
          <View style={styles.tipIcon}>
            <Ionicons name="time" size={24} color={COLORS.accent} />
          </View>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>Meal Timing</Text>
            <Text style={styles.tipText}>
              Eat protein within 30 minutes after your workout for best results
            </Text>
          </View>
        </View>
        <View style={styles.tipCard}>
          <View style={styles.tipIcon}>
            <Ionicons name="leaf" size={24} color={COLORS.success} />
          </View>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>Eat Your Greens</Text>
            <Text style={styles.tipText}>
              Include vegetables in every meal for essential vitamins and fiber
            </Text>
          </View>
        </View>
      </View>

      {/* Macro Calculator Preview */}
      <TouchableOpacity style={styles.calculatorCard}>
        <View style={styles.calculatorContent}>
          <View style={styles.calculatorIcon}>
            <Ionicons name="calculator" size={28} color={COLORS.white} />
          </View>
          <View style={styles.calculatorText}>
            <Text style={styles.calculatorTitle}>Macro Calculator</Text>
            <Text style={styles.calculatorSubtitle}>
              Calculate your daily protein, carbs, and fat needs
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-forward" size={24} color={COLORS.textSecondary} />
      </TouchableOpacity>
    </View>
  );

  const renderMealIdeas = () => (
    <View style={styles.content}>
      {/* Meal Type Filter */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterContainer}
      >
        {mealTypes.map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.filterChip,
              selectedMealType === type && styles.filterChipActive,
            ]}
            onPress={() => setSelectedMealType(type)}
          >
            <Text style={[
              styles.filterChipText,
              selectedMealType === type && styles.filterChipTextActive,
            ]}>
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Meal Ideas Grid */}
      <View style={styles.mealsGrid}>
        {filteredMealIdeas.map((meal) => (
          <MealIdeaCard
            key={meal.id}
            meal={meal}
            onPress={() => {}}
          />
        ))}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Nutrition</Text>
        <TouchableOpacity style={styles.searchButton}>
          <Ionicons name="search" size={24} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'plans' && styles.tabActive]}
          onPress={() => setActiveTab('plans')}
        >
          <Ionicons 
            name="calendar" 
            size={20} 
            color={activeTab === 'plans' ? COLORS.primary : COLORS.textSecondary} 
          />
          <Text style={[styles.tabText, activeTab === 'plans' && styles.tabTextActive]}>
            Meal Plans
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'ideas' && styles.tabActive]}
          onPress={() => setActiveTab('ideas')}
        >
          <Ionicons 
            name="bulb" 
            size={20} 
            color={activeTab === 'ideas' ? COLORS.primary : COLORS.textSecondary} 
          />
          <Text style={[styles.tabText, activeTab === 'ideas' && styles.tabTextActive]}>
            Meal Ideas
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {activeTab === 'plans' ? renderMealPlans() : renderMealIdeas()}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: '800',
    color: COLORS.white,
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.cardDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
  tabTextActive: {
    color: COLORS.primary,
  },
  scrollContent: {
    paddingBottom: SPACING.xxl,
  },
  content: {
    paddingHorizontal: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: SPACING.xs,
  },
  sectionSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  plansScroll: {
    paddingRight: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  nutritionTips: {
    marginBottom: SPACING.xl,
  },
  tipsTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: SPACING.md,
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  tipIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(108, 99, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: 2,
  },
  tipText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  calculatorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  calculatorContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  calculatorIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  calculatorText: {
    flex: 1,
  },
  calculatorTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 2,
  },
  calculatorSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  filterContainer: {
    paddingBottom: SPACING.md,
  },
  filterChip: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.cardDark,
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: COLORS.white,
  },
  mealsGrid: {
    marginTop: SPACING.md,
  },
});
