import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Article } from '../constants/data';
import { COLORS, BORDER_RADIUS, FONTS, SPACING, SHADOWS } from '../constants/theme';
import { useApp } from '../context/AppContext';

interface ArticleCardProps {
  article: Article;
  onPress: () => void;
  variant?: 'default' | 'compact' | 'horizontal';
}

export default function ArticleCard({ article, onPress, variant = 'default' }: ArticleCardProps) {
  const { favoriteArticles, toggleFavoriteArticle } = useApp();
  const isFavorite = favoriteArticles.includes(article.id);

  if (variant === 'compact') {
    return (
      <TouchableOpacity 
        style={styles.compactCard} 
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Image source={{ uri: article.image }} style={styles.compactImage} />
        <View style={styles.compactOverlay}>
          {article.type === 'video' && (
            <View style={styles.playButton}>
              <Ionicons name="play" size={20} color={COLORS.white} />
            </View>
          )}
          <View style={styles.compactContent}>
            <Text style={styles.compactTitle} numberOfLines={2}>{article.title}</Text>
            <View style={styles.compactMeta}>
              <Ionicons 
                name={article.type === 'video' ? 'videocam' : 'document-text'} 
                size={12} 
                color={COLORS.textSecondary} 
              />
              <Text style={styles.compactMetaText}>
                {article.type === 'video' ? `${article.readTime} min` : `${article.readTime} min read`}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  if (variant === 'horizontal') {
    return (
      <TouchableOpacity 
        style={styles.horizontalCard} 
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Image source={{ uri: article.image }} style={styles.horizontalImage} />
        {article.type === 'video' && (
          <View style={styles.horizontalPlayButton}>
            <Ionicons name="play" size={16} color={COLORS.white} />
          </View>
        )}
        <View style={styles.horizontalContent}>
          <View style={styles.horizontalHeader}>
            <View style={styles.typeBadge}>
              <Ionicons 
                name={article.type === 'video' ? 'videocam' : 'document-text'} 
                size={10} 
                color={COLORS.white} 
              />
              <Text style={styles.typeBadgeText}>
                {article.type === 'video' ? 'Video' : 'Article'}
              </Text>
            </View>
            <TouchableOpacity onPress={() => toggleFavoriteArticle(article.id)}>
              <Ionicons 
                name={isFavorite ? 'bookmark' : 'bookmark-outline'} 
                size={18} 
                color={isFavorite ? COLORS.primary : COLORS.textSecondary} 
              />
            </TouchableOpacity>
          </View>
          <Text style={styles.horizontalTitle} numberOfLines={2}>{article.title}</Text>
          <View style={styles.horizontalMeta}>
            <Text style={styles.horizontalAuthor}>{article.author}</Text>
            <Text style={styles.horizontalDot}>•</Text>
            <Text style={styles.horizontalTime}>
              {article.type === 'video' ? `${article.readTime} min` : `${article.readTime} min read`}
            </Text>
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
      <Image source={{ uri: article.image }} style={styles.image} />
      {article.type === 'video' && (
        <View style={styles.playButtonLarge}>
          <Ionicons name="play" size={32} color={COLORS.white} />
        </View>
      )}
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.typeBadge}>
            <Ionicons 
              name={article.type === 'video' ? 'videocam' : 'document-text'} 
              size={12} 
              color={COLORS.white} 
            />
            <Text style={styles.typeBadgeText}>
              {article.type === 'video' ? 'Video' : 'Article'}
            </Text>
          </View>
          <TouchableOpacity onPress={() => toggleFavoriteArticle(article.id)}>
            <Ionicons 
              name={isFavorite ? 'bookmark' : 'bookmark-outline'} 
              size={22} 
              color={isFavorite ? COLORS.primary : COLORS.textSecondary} 
            />
          </TouchableOpacity>
        </View>
        <Text style={styles.title}>{article.title}</Text>
        <Text style={styles.description} numberOfLines={2}>{article.content}</Text>
        <View style={styles.footer}>
          <View style={styles.authorInfo}>
            <View style={styles.authorAvatar}>
              <Ionicons name="person" size={14} color={COLORS.textSecondary} />
            </View>
            <Text style={styles.authorName}>{article.author}</Text>
          </View>
          <View style={styles.meta}>
            <Ionicons name="time-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.metaText}>
              {article.type === 'video' ? `${article.readTime} min` : `${article.readTime} min read`}
            </Text>
          </View>
        </View>
        <View style={styles.tags}>
          {article.tags.slice(0, 3).map((tag, index) => (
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
    height: 180,
  },
  playButtonLarge: {
    position: 'absolute',
    top: 70,
    left: '50%',
    marginLeft: -28,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(108, 99, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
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
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  typeBadgeText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    marginLeft: 4,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.backgroundTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.xs,
  },
  authorName: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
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
  },
  tagText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  // Compact variant
  compactCard: {
    width: 160,
    height: 200,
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
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  playButton: {
    position: 'absolute',
    top: '40%',
    left: '50%',
    marginLeft: -18,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(108, 99, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactContent: {
    padding: SPACING.sm,
  },
  compactTitle: {
    color: COLORS.white,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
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
  // Horizontal variant
  horizontalCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  horizontalImage: {
    width: 100,
    height: 100,
  },
  horizontalPlayButton: {
    position: 'absolute',
    left: 38,
    top: 38,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(108, 99, 255, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalContent: {
    flex: 1,
    padding: SPACING.sm,
    justifyContent: 'center',
  },
  horizontalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  horizontalTitle: {
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  horizontalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  horizontalAuthor: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  horizontalDot: {
    color: COLORS.textMuted,
    marginHorizontal: SPACING.xs,
  },
  horizontalTime: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
  },
});
