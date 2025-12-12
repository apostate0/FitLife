import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Challenge } from '../constants/data';
import { COLORS, BORDER_RADIUS, FONTS, SPACING, SHADOWS } from '../constants/theme';
import { useApp } from '../context/AppContext';

interface ChallengeCardProps {
  challenge: Challenge;
  onPress: () => void;
  variant?: 'default' | 'featured';
}

export default function ChallengeCard({ challenge, onPress, variant = 'default' }: ChallengeCardProps) {
  const { enrolledChallenges, challengeProgress, enrollInChallenge } = useApp();
  const isEnrolled = enrolledChallenges.includes(challenge.id);
  const progress = challengeProgress[challenge.id] || 0;

  if (variant === 'featured') {
    return (
      <TouchableOpacity 
        style={styles.featuredCard} 
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Image source={{ uri: challenge.image }} style={styles.featuredImage} />
        <View style={styles.featuredOverlay}>
          <View style={styles.featuredBadge}>
            <Ionicons name="trophy" size={14} color={COLORS.warning} />
            <Text style={styles.featuredBadgeText}>Weekly Challenge</Text>
          </View>
          <View style={styles.featuredContent}>
            <Text style={styles.featuredTitle}>{challenge.title}</Text>
            <Text style={styles.featuredDescription} numberOfLines={2}>
              {challenge.description}
            </Text>
            <View style={styles.featuredMeta}>
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={16} color={COLORS.textSecondary} />
                <Text style={styles.metaText}>{challenge.duration_days} days</Text>
              </View>
              <View style={styles.metaItem}>
                <Ionicons name="people-outline" size={16} color={COLORS.textSecondary} />
                <Text style={styles.metaText}>{challenge.participants.toLocaleString()} joined</Text>
              </View>
            </View>
            {isEnrolled && (
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${progress}%` }]} />
                </View>
                <Text style={styles.progressText}>{progress}% complete</Text>
              </View>
            )}
            <TouchableOpacity 
              style={[styles.enrollButton, isEnrolled && styles.enrolledButton]}
              onPress={() => enrollInChallenge(challenge.id)}
            >
              <Ionicons 
                name={isEnrolled ? 'checkmark-circle' : 'add-circle-outline'} 
                size={18} 
                color={COLORS.white} 
              />
              <Text style={styles.enrollButtonText}>
                {isEnrolled ? 'Enrolled' : 'Join Challenge'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Image source={{ uri: challenge.image }} style={styles.image} />
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.durationBadge}>
            <Ionicons name="calendar" size={12} color={COLORS.white} />
            <Text style={styles.durationText}>{challenge.duration_days} days</Text>
          </View>
          {isEnrolled && (
            <View style={styles.enrolledBadge}>
              <Ionicons name="checkmark" size={12} color={COLORS.success} />
            </View>
          )}
        </View>
        <Text style={styles.title}>{challenge.title}</Text>
        <Text style={styles.description} numberOfLines={2}>{challenge.description}</Text>
        <View style={styles.footer}>
          <View style={styles.participants}>
            <Ionicons name="people-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.participantsText}>
              {challenge.participants.toLocaleString()} participants
            </Text>
          </View>
        </View>
        {isEnrolled && (
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
            <Text style={styles.progressText}>{progress}%</Text>
          </View>
        )}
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
    height: 120,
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
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  durationText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    marginLeft: 4,
  },
  enrolledBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    padding: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  participants: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  participantsText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    marginLeft: SPACING.xs,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.backgroundTertiary,
    borderRadius: 3,
    marginRight: SPACING.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  progressText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
    width: 40,
  },
  // Featured variant
  featuredCard: {
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    marginBottom: SPACING.lg,
    ...SHADOWS.large,
  },
  featuredImage: {
    width: '100%',
    height: 280,
    position: 'absolute',
  },
  featuredOverlay: {
    height: 280,
    backgroundColor: 'rgba(0,0,0,0.55)',
    padding: SPACING.lg,
    justifyContent: 'space-between',
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 193, 7, 0.2)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    alignSelf: 'flex-start',
  },
  featuredBadgeText: {
    color: COLORS.warning,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    marginLeft: SPACING.xs,
  },
  featuredContent: {},
  featuredTitle: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  featuredDescription: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
    lineHeight: 22,
    marginBottom: SPACING.md,
  },
  featuredMeta: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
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
  enrollButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  enrolledButton: {
    backgroundColor: COLORS.success,
  },
  enrollButtonText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginLeft: SPACING.sm,
  },
});
