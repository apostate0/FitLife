import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/theme';

interface GradientBackgroundProps {
  children: React.ReactNode;
  colors?: string[];
  style?: ViewStyle;
  variant?: 'primary' | 'accent' | 'dark';
}

export default function GradientBackground({ 
  children, 
  colors, 
  style,
  variant = 'primary' 
}: GradientBackgroundProps) {
  const getColors = (): string[] => {
    if (colors) return colors;
    
    switch (variant) {
      case 'primary':
        return [COLORS.primary, COLORS.primaryDark, '#3D37A0'];
      case 'accent':
        return [COLORS.accent, COLORS.accentDark, '#C44A5E'];
      case 'dark':
        return [COLORS.backgroundSecondary, COLORS.background, '#050505'];
      default:
        return [COLORS.primary, COLORS.primaryDark];
    }
  };

  return (
    <LinearGradient
      colors={getColors() as any}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, style]}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
