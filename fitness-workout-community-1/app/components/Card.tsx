import React from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { COLORS, BORDER_RADIUS, SHADOWS, SPACING } from '../constants/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: 'none' | 'small' | 'medium' | 'large';
}

export default function Card({ 
  children, 
  style, 
  onPress,
  variant = 'default',
  padding = 'medium',
}: CardProps) {
  const getCardStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      backgroundColor: COLORS.cardDark,
      borderRadius: BORDER_RADIUS.lg,
      overflow: 'hidden',
    };

    const paddingStyles: Record<string, ViewStyle> = {
      none: {},
      small: { padding: SPACING.sm },
      medium: { padding: SPACING.lg },
      large: { padding: SPACING.xl },
    };

    const variantStyles: Record<string, ViewStyle> = {
      default: {},
      elevated: { ...SHADOWS.medium },
      outlined: { borderWidth: 1, borderColor: COLORS.border },
    };

    return {
      ...baseStyle,
      ...paddingStyles[padding],
      ...variantStyles[variant],
    };
  };

  if (onPress) {
    return (
      <TouchableOpacity 
        onPress={onPress} 
        activeOpacity={0.8}
        style={[getCardStyle(), style]}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[getCardStyle(), style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({});
