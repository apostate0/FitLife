import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { PRESET_WORKOUTS, ARTICLES, MEAL_IDEAS } from '../constants/data';
import WorkoutCard from '../components/WorkoutCard';
import ArticleCard from '../components/ArticleCard';
import { MealIdeaCard } from '../components/MealCard';

type TabType = 'workouts' | 'articles' | 'meals';

export default function FavoritesScreen() {
  const router = useRouter();
  const { favoriteWorkouts, favoriteArticles, favoriteMeals, getAllWorkouts } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('workouts');

  const allWorkouts = getAllWorkouts();
  const savedWorkouts = allWorkouts.filter(w => favoriteWorkouts.includes(w.id));
  const savedArticles = ARTICLES.filter(a => favoriteArticles.includes(a.id));
  const savedMeals = MEAL_IDEAS.filter(m => favoriteMeals.includes(m.id));

  const tabs: { key: TabType; label: string; count: number; icon: string }[] = [
    { key: 'workouts', label: 'Workouts', count: savedWorkouts.length, icon: 'barbell' },
    { key: 'articles', label: 'Articles', count: savedArticles.length, icon: 'document-text' },
    { key: 'meals', label: 'Meals', count: savedMeals.length, icon: 'restaurant' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'workouts':
        return savedWorkouts.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="heart-outline" size={64} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No Saved Workouts</Text>
            <Text style={styles.emptySubtitle}>
              Tap the heart icon on any workout to save it here
            </Text>
            <TouchableOpacity 
              style={styles.browseButton}
              onPress={() => router.push('/(tabs)/workouts')}
            >
              <Text style={styles.browseButtonText}>Browse Workouts</Text>
            </TouchableOpacity>
          </View>
        ) : (
          savedWorkouts.map((workout) => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              onPress={() => router.push(`/workout/${workout.id}`)}
            />
          ))
        );

      case 'articles':
        return savedArticles.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="bookmark-outline" size={64} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No Saved Articles</Text>
            <Text style={styles.emptySubtitle}>
              Bookmark articles and videos to read them later
            </Text>
            <TouchableOpacity 
              style={styles.browseButton}
              onPress={() => router.push('/resources')}
            >
              <Text style={styles.browseButtonText}>Browse Resources</Text>
            </TouchableOpacity>
          </View>
        ) : (
          savedArticles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              onPress={() => {}}
            />
          ))
        );

      case 'meals':
        return savedMeals.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="restaurant-outline" size={64} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No Saved Meals</Text>
            <Text style={styles.emptySubtitle}>
              Save your favorite meal ideas for quick access
            </Text>
            <TouchableOpacity 
              style={styles.browseButton}
              onPress={() => router.push('/(tabs)/nutrition')}
            >
              <Text style={styles.browseButtonText}>Browse Meals</Text>
            </TouchableOpacity>
          </View>
        ) : (
          savedMeals.map((meal) => (
            <MealIdeaCard
              key={meal.id}
              meal={meal}
              onPress={() => {}}
            />
          ))
        );
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <Text style={styles.title}>Favorites</Text>
        <View style={{ width: 44 }} />
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="heart" size={24} color={COLORS.accent} />
          <Text style={styles.statValue}>
            {favoriteWorkouts.length + favoriteArticles.length + favoriteMeals.length}
          </Text>
          <Text style={styles.statLabel}>Total Saved</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons 
              name={tab.icon as any} 
              size={18} 
              color={activeTab === tab.key ? COLORS.primary : COLORS.textSecondary} 
            />
            <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
              {tab.label}
            </Text>
            {tab.count > 0 && (
              <View style={[styles.tabBadge, activeTab === tab.key && styles.tabBadgeActive]}>
                <Text style={[styles.tabBadgeText, activeTab === tab.key && styles.tabBadgeTextActive]}>
                  {tab.count}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {renderContent()}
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.cardDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.white,
  },
  statsContainer: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  statCard: {
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: '800',
    color: COLORS.white,
    marginTop: SPACING.sm,
  },
  statLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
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
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  tabTextActive: {
    color: COLORS.primary,
  },
  tabBadge: {
    backgroundColor: COLORS.backgroundTertiary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
    marginLeft: SPACING.xs,
  },
  tabBadgeActive: {
    backgroundColor: COLORS.primary,
  },
  tabBadgeText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabBadgeTextActive: {
    color: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
  },
  emptyTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.lg,
  },
  emptySubtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    lineHeight: 22,
  },
  browseButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginTop: SPACING.xl,
  },
  browseButtonText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});
