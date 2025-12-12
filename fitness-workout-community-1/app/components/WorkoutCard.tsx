import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WorkoutRoutine } from '../constants/data';
import { COLORS, BORDER_RADIUS, FONTS, SPACING, SHADOWS } from '../constants/theme';
import { useApp } from '../context/AppContext';

interface WorkoutCardProps {
  workout: WorkoutRoutine;
  onPress: () => void;
  variant?: 'default' | 'compact' | 'featured';
}

export default function WorkoutCard({ workout, onPress, variant = 'default' }: WorkoutCardProps) {
  const { favoriteWorkouts, toggleFavoriteWorkout } = useApp();
  const isFavorite = favoriteWorkouts.includes(workout.id);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Beginner':
        return COLORS.success;
      case 'Intermediate':
        return COLORS.warning;
      case 'Advanced':
        return COLORS.accent;
      default:
        return COLORS.primary;
    }
  };

  if (variant === 'compact') {
    return (
      <TouchableOpacity 
        style={styles.compactCard} 
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Image source={{ uri: workout.image }} style={styles.compactImage} />
        <View style={styles.compactOverlay}>
          <View style={[styles.levelBadge, { backgroundColor: getLevelColor(workout.level) }]}>
            <Text style={styles.levelText}>{workout.level}</Text>
          </View>
          <Text style={styles.compactTitle} numberOfLines={2}>{workout.title}</Text>
          <View style={styles.compactMeta}>
            <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
            <Text style={styles.compactMetaText}>{workout.duration_min} min</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  if (variant === 'featured') {
    return (
      <TouchableOpacity 
        style={styles.featuredCard} 
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Image source={{ uri: workout.image }} style={styles.featuredImage} />
        <View style={styles.featuredGradient}>
          <View style={styles.featuredContent}>
            <View style={[styles.levelBadge, { backgroundColor: getLevelColor(workout.level) }]}>
              <Text style={styles.levelText}>{workout.level}</Text>
            </View>
            <Text style={styles.featuredTitle}>{workout.title}</Text>
            <Text style={styles.featuredDescription} numberOfLines={2}>
              {workout.description}
            </Text>
            <View style={styles.featuredMeta}>
              <View style={styles.metaItem}>
                <Ionicons name="time-outline" size={16} color={COLORS.textSecondary} />
                <Text style={styles.metaText}>{workout.duration_min} min</Text>
              </View>
              <View style={styles.metaItem}>
                <Ionicons name="flame-outline" size={16} color={COLORS.accent} />
                <Text style={styles.metaText}>{workout.calories} cal</Text>
              </View>
              <View style={styles.metaItem}>
                <Ionicons name="barbell-outline" size={16} color={COLORS.textSecondary} />
                <Text style={styles.metaText}>{workout.exercises.length} exercises</Text>
              </View>
            </View>
          </View>
        </View>
        <TouchableOpacity 
          style={styles.favoriteButton}
          onPress={() => toggleFavoriteWorkout(workout.id)}
        >
          <Ionicons 
            name={isFavorite ? 'heart' : 'heart-outline'} 
            size={24} 
            color={isFavorite ? COLORS.accent : COLORS.white} 
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Image source={{ uri: workout.image }} style={styles.image} />
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={[styles.levelBadge, { backgroundColor: getLevelColor(workout.level) }]}>
            <Text style={styles.levelText}>{workout.level}</Text>
          </View>
          <TouchableOpacity onPress={() => toggleFavoriteWorkout(workout.id)}>
            <Ionicons 
              name={isFavorite ? 'heart' : 'heart-outline'} 
              size={22} 
              color={isFavorite ? COLORS.accent : COLORS.textSecondary} 
            />
          </TouchableOpacity>
        </View>
        <Text style={styles.title}>{workout.title}</Text>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.metaText}>{workout.duration_min} min</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="flame-outline" size={14} color={COLORS.accent} />
            <Text style={styles.metaText}>{workout.calories} cal</Text>
          </View>
        </View>
        <View style={styles.tags}>
          {workout.tags.slice(0, 3).map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    ...SHADOWS.medium,
  },
  image: {
    width: '100%',
    height: 160,
  },
  content: {
    padding: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  levelBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  levelText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  meta: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.lg,
  },
  metaText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginLeft: SPACING.xs,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: COLORS.backgroundTertiary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.xs,
    marginTop: SPACING.xs,
  },
  tagText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  // Compact variant
  compactCard: {
    width: 140,
    height: 180,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    marginRight: SPACING.md,
    ...SHADOWS.small,
  },
  compactImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  compactOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    padding: SPACING.sm,
    justifyContent: 'flex-end',
  },
  compactTitle: {
    color: COLORS.white,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    marginTop: SPACING.xs,
  },
  compactMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  compactMetaText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
    marginLeft: 4,
  },
  // Featured variant
  featuredCard: {
    width: 280,
    height: 320,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    marginRight: SPACING.lg,
    ...SHADOWS.large,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  featuredGradient: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  featuredContent: {
    padding: SPACING.lg,
  },
  featuredTitle: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    marginTop: SPACING.sm,
  },
  featuredDescription: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginTop: SPACING.xs,
    lineHeight: 20,
  },
  featuredMeta: {
    flexDirection: 'row',
    marginTop: SPACING.md,
  },
  favoriteButton: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: BORDER_RADIUS.full,
    padding: SPACING.sm,
  },
});
