import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  TextInput,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { PRESET_WORKOUTS, WorkoutLevel } from '../constants/data';
import WorkoutCard from '../components/WorkoutCard';

const LEVELS: WorkoutLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const CATEGORIES = ['All', 'Full Body', 'HIIT', 'Strength', 'Core', 'Yoga', 'Cardio'];

export default function WorkoutsScreen() {
  const router = useRouter();
  const { getAllWorkouts, customWorkouts } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<WorkoutLevel | 'All'>('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeTab, setActiveTab] = useState<'preset' | 'custom'>('preset');

  const allWorkouts = getAllWorkouts();

  const filteredWorkouts = useMemo(() => {
    let workouts = activeTab === 'preset' 
      ? PRESET_WORKOUTS 
      : customWorkouts;

    if (searchQuery) {
      workouts = workouts.filter(w => 
        w.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    if (selectedLevel !== 'All') {
      workouts = workouts.filter(w => w.level === selectedLevel);
    }

    if (selectedCategory !== 'All') {
      workouts = workouts.filter(w => 
        w.tags.some(t => t.toLowerCase().includes(selectedCategory.toLowerCase()))
      );
    }

    return workouts;
  }, [searchQuery, selectedLevel, selectedCategory, activeTab, customWorkouts]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Workouts</Text>
        <TouchableOpacity 
          style={styles.createButton}
          onPress={() => router.push('/workout/create')}
        >
          <Ionicons name="add" size={24} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search workouts..."
          placeholderTextColor={COLORS.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'preset' && styles.tabActive]}
          onPress={() => setActiveTab('preset')}
        >
          <Text style={[styles.tabText, activeTab === 'preset' && styles.tabTextActive]}>
            Preset Routines
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'custom' && styles.tabActive]}
          onPress={() => setActiveTab('custom')}
        >
          <Text style={[styles.tabText, activeTab === 'custom' && styles.tabTextActive]}>
            My Routines ({customWorkouts.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Level Filter */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContainer}
      >
        <TouchableOpacity
          style={[styles.filterChip, selectedLevel === 'All' && styles.filterChipActive]}
          onPress={() => setSelectedLevel('All')}
        >
          <Text style={[styles.filterChipText, selectedLevel === 'All' && styles.filterChipTextActive]}>
            All Levels
          </Text>
        </TouchableOpacity>
        {LEVELS.map((level) => (
          <TouchableOpacity
            key={level}
            style={[styles.filterChip, selectedLevel === level && styles.filterChipActive]}
            onPress={() => setSelectedLevel(level)}
          >
            <Text style={[styles.filterChipText, selectedLevel === level && styles.filterChipTextActive]}>
              {level}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Category Filter */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.filterContainer}
      >
        {CATEGORIES.map((category) => (
          <TouchableOpacity
            key={category}
            style={[styles.categoryChip, selectedCategory === category && styles.categoryChipActive]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text style={[styles.categoryChipText, selectedCategory === category && styles.categoryChipTextActive]}>
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Workouts List */}
      <ScrollView 
        style={styles.workoutsList}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.workoutsContent}
      >
        {filteredWorkouts.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="barbell-outline" size={64} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>
              {activeTab === 'custom' ? 'No Custom Routines' : 'No Workouts Found'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {activeTab === 'custom' 
                ? 'Create your first custom routine to see it here'
                : 'Try adjusting your filters or search query'}
            </Text>
            {activeTab === 'custom' && (
              <TouchableOpacity 
                style={styles.createRoutineButton}
                onPress={() => router.push('/workout/create')}
              >
                <Ionicons name="add" size={20} color={COLORS.white} />
                <Text style={styles.createRoutineText}>Create Routine</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredWorkouts.map((workout) => (
            <WorkoutCard
              key={workout.id}
              workout={workout}
              onPress={() => router.push(`/workout/${workout.id}`)}
            />
          ))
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
  createButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  searchInput: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.md,
    marginLeft: SPACING.sm,
    paddingVertical: SPACING.md,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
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
  },
  tabTextActive: {
    color: COLORS.primary,
  },
  filterScroll: {
    maxHeight: 44,
    marginBottom: SPACING.sm,
  },
  filterContainer: {
    paddingHorizontal: SPACING.lg,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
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
  categoryScroll: {
    maxHeight: 36,
    marginBottom: SPACING.md,
  },
  categoryChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.sm,
  },
  categoryChipActive: {
    backgroundColor: 'rgba(108, 99, 255, 0.2)',
  },
  categoryChipText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
  },
  categoryChipTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  workoutsList: {
    flex: 1,
  },
  workoutsContent: {
    paddingHorizontal: SPACING.lg,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxxl * 2,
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
  },
  createRoutineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginTop: SPACING.xl,
  },
  createRoutineText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginLeft: SPACING.sm,
  },
});
