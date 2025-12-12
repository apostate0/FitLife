import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { PRESET_WORKOUTS, ARTICLES, MEAL_IDEAS, MEAL_PLANS } from '../constants/data';
import WorkoutCard from '../components/WorkoutCard';
import ArticleCard from '../components/ArticleCard';
import { MealIdeaCard } from '../components/MealCard';

type SearchCategory = 'all' | 'workouts' | 'nutrition' | 'articles';

const RECENT_SEARCHES = ['HIIT workout', 'Protein meals', 'Fat loss tips', 'Morning routine'];
const TRENDING_TAGS = ['Full Body', 'Quick Workout', 'High Protein', 'Beginner', 'Core'];

export default function SearchScreen() {
  const router = useRouter();
  const { getAllWorkouts } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<SearchCategory>('all');
  const [recentSearches, setRecentSearches] = useState(RECENT_SEARCHES);

  const allWorkouts = getAllWorkouts();

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return { workouts: [], articles: [], meals: [] };

    const query = searchQuery.toLowerCase();

    const workouts = allWorkouts.filter(w => 
      w.title.toLowerCase().includes(query) ||
      w.tags.some(t => t.toLowerCase().includes(query)) ||
      w.description.toLowerCase().includes(query)
    );

    const articles = ARTICLES.filter(a => 
      a.title.toLowerCase().includes(query) ||
      a.tags.some(t => t.toLowerCase().includes(query)) ||
      a.content.toLowerCase().includes(query)
    );

    const meals = MEAL_IDEAS.filter(m => 
      m.title.toLowerCase().includes(query) ||
      m.type.toLowerCase().includes(query) ||
      m.ingredients.some(i => i.toLowerCase().includes(query))
    );

    return { workouts, articles, meals };
  }, [searchQuery, allWorkouts]);

  const hasResults = searchResults.workouts.length > 0 || 
    searchResults.articles.length > 0 || 
    searchResults.meals.length > 0;

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() && !recentSearches.includes(query)) {
      setRecentSearches([query, ...recentSearches.slice(0, 4)]);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  const categories: { key: SearchCategory; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'workouts', label: 'Workouts' },
    { key: 'nutrition', label: 'Nutrition' },
    { key: 'articles', label: 'Articles' },
  ];

  const filteredResults = useMemo(() => {
    switch (category) {
      case 'workouts':
        return { ...searchResults, articles: [], meals: [] };
      case 'nutrition':
        return { ...searchResults, workouts: [], articles: [] };
      case 'articles':
        return { ...searchResults, workouts: [], meals: [] };
      default:
        return searchResults;
    }
  }, [category, searchResults]);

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
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search workouts, meals, articles..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch}>
              <Ionicons name="close-circle" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filter */}
      <View style={styles.categoryContainer}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.key}
            style={[styles.categoryChip, category === cat.key && styles.categoryChipActive]}
            onPress={() => setCategory(cat.key)}
          >
            <Text style={[styles.categoryChipText, category === cat.key && styles.categoryChipTextActive]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {!searchQuery.trim() ? (
          /* Empty State - Show Recent & Trending */
          <>
            {/* Recent Searches */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent Searches</Text>
                <TouchableOpacity onPress={() => setRecentSearches([])}>
                  <Text style={styles.clearText}>Clear</Text>
                </TouchableOpacity>
              </View>
              {recentSearches.map((search, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.recentItem}
                  onPress={() => handleSearch(search)}
                >
                  <Ionicons name="time-outline" size={18} color={COLORS.textSecondary} />
                  <Text style={styles.recentText}>{search}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Trending Tags */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Trending</Text>
              <View style={styles.tagsContainer}>
                {TRENDING_TAGS.map((tag, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.trendingTag}
                    onPress={() => handleSearch(tag)}
                  >
                    <Ionicons name="trending-up" size={14} color={COLORS.primary} />
                    <Text style={styles.trendingTagText}>{tag}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Popular Workouts */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Popular Workouts</Text>
              {PRESET_WORKOUTS.slice(0, 3).map((workout) => (
                <WorkoutCard
                  key={workout.id}
                  workout={workout}
                  onPress={() => router.push(`/workout/${workout.id}`)}
                />
              ))}
            </View>
          </>
        ) : hasResults ? (
          /* Search Results */
          <>
            {/* Results Count */}
            <Text style={styles.resultsCount}>
              {filteredResults.workouts.length + filteredResults.articles.length + filteredResults.meals.length} results for "{searchQuery}"
            </Text>

            {/* Workouts Results */}
            {filteredResults.workouts.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  Workouts ({filteredResults.workouts.length})
                </Text>
                {filteredResults.workouts.map((workout) => (
                  <WorkoutCard
                    key={workout.id}
                    workout={workout}
                    onPress={() => router.push(`/workout/${workout.id}`)}
                  />
                ))}
              </View>
            )}

            {/* Meals Results */}
            {filteredResults.meals.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  Meals ({filteredResults.meals.length})
                </Text>
                {filteredResults.meals.map((meal) => (
                  <MealIdeaCard
                    key={meal.id}
                    meal={meal}
                    onPress={() => {}}
                  />
                ))}
              </View>
            )}

            {/* Articles Results */}
            {filteredResults.articles.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  Articles ({filteredResults.articles.length})
                </Text>
                {filteredResults.articles.map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    onPress={() => {}}
                    variant="horizontal"
                  />
                ))}
              </View>
            )}
          </>
        ) : (
          /* No Results */
          <View style={styles.noResults}>
            <Ionicons name="search-outline" size={64} color={COLORS.textMuted} />
            <Text style={styles.noResultsTitle}>No results found</Text>
            <Text style={styles.noResultsSubtitle}>
              Try different keywords or browse our categories
            </Text>
          </View>
        )}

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
    marginRight: SPACING.sm,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
  },
  searchInput: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.md,
    marginLeft: SPACING.sm,
    paddingVertical: SPACING.md,
  },
  categoryContainer: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  categoryChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.cardDark,
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryChipText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  categoryChipTextActive: {
    color: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: SPACING.md,
  },
  clearText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.primary,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  recentText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  trendingTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(108, 99, 255, 0.15)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  trendingTagText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.primary,
    marginLeft: SPACING.xs,
  },
  resultsCount: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  noResults: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
  },
  noResultsTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.lg,
  },
  noResultsSubtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.xl,
  },
});
