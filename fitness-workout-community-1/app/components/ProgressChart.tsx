import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { COLORS, BORDER_RADIUS, FONTS, SPACING } from '../constants/theme';

const { width } = Dimensions.get('window');

interface ProgressChartProps {
  data: { label: string; value: number }[];
  maxValue?: number;
  title?: string;
  unit?: string;
}

export default function ProgressChart({ data, maxValue, title, unit = '' }: ProgressChartProps) {
  const calculatedMax = maxValue || Math.max(...data.map(d => d.value)) * 1.2;
  const chartWidth = width - SPACING.lg * 4;
  const barWidth = (chartWidth - (data.length - 1) * SPACING.sm) / data.length;

  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      <View style={styles.chartContainer}>
        <View style={styles.yAxis}>
          <Text style={styles.yAxisLabel}>{Math.round(calculatedMax)}{unit}</Text>
          <Text style={styles.yAxisLabel}>{Math.round(calculatedMax / 2)}{unit}</Text>
          <Text style={styles.yAxisLabel}>0{unit}</Text>
        </View>
        <View style={styles.chart}>
          <View style={styles.gridLines}>
            <View style={styles.gridLine} />
            <View style={styles.gridLine} />
            <View style={styles.gridLine} />
          </View>
          <View style={styles.bars}>
            {data.map((item, index) => {
              const barHeight = (item.value / calculatedMax) * 150;
              return (
                <View key={index} style={styles.barContainer}>
                  <View style={styles.barWrapper}>
                    <View 
                      style={[
                        styles.bar, 
                        { 
                          height: Math.max(barHeight, 4),
                          width: Math.min(barWidth, 40),
                        }
                      ]} 
                    />
                  </View>
                  <Text style={styles.barLabel}>{item.label}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}

interface CircularProgressProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  value?: string;
  color?: string;
}

export function CircularProgress({ 
  progress, 
  size = 120, 
  strokeWidth = 10,
  label,
  value,
  color = COLORS.primary,
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <View style={[styles.circularContainer, { width: size, height: size }]}>
      <View style={styles.circularBackground}>
        <View 
          style={[
            styles.circularTrack, 
            { 
              width: size, 
              height: size, 
              borderRadius: size / 2,
              borderWidth: strokeWidth,
            }
          ]} 
        />
        <View 
          style={[
            styles.circularProgress, 
            { 
              width: size, 
              height: size, 
              borderRadius: size / 2,
              borderWidth: strokeWidth,
              borderColor: color,
              transform: [{ rotate: '-90deg' }],
            }
          ]} 
        />
      </View>
      <View style={styles.circularContent}>
        {value && <Text style={[styles.circularValue, { color }]}>{value}</Text>}
        {label && <Text style={styles.circularLabel}>{label}</Text>}
      </View>
    </View>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  value: string;
  label: string;
  trend?: { value: number; isPositive: boolean };
}

export function StatCard({ icon, value, label, trend }: StatCardProps) {
  return (
    <View style={styles.statCard}>
      <View style={styles.statIcon}>{icon}</View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {trend && (
        <View style={[styles.trendBadge, trend.isPositive ? styles.trendPositive : styles.trendNegative]}>
          <Text style={styles.trendText}>
            {trend.isPositive ? '+' : ''}{trend.value}%
          </Text>
        </View>
      )}
    </View>
  );
}

interface WeeklyHeatmapProps {
  data: { day: string; completed: boolean }[];
}

export function WeeklyHeatmap({ data }: WeeklyHeatmapProps) {
  return (
    <View style={styles.heatmapContainer}>
      {data.map((item, index) => (
        <View key={index} style={styles.heatmapDay}>
          <View 
            style={[
              styles.heatmapCell, 
              item.completed ? styles.heatmapCompleted : styles.heatmapEmpty
            ]} 
          />
          <Text style={styles.heatmapLabel}>{item.day}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  chartContainer: {
    flexDirection: 'row',
  },
  yAxis: {
    width: 40,
    justifyContent: 'space-between',
    paddingBottom: 24,
  },
  yAxisLabel: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    textAlign: 'right',
  },
  chart: {
    flex: 1,
    height: 180,
  },
  gridLines: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 24,
    justifyContent: 'space-between',
  },
  gridLine: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  bars: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingBottom: 24,
  },
  barContainer: {
    alignItems: 'center',
  },
  barWrapper: {
    height: 150,
    justifyContent: 'flex-end',
  },
  bar: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.sm,
    minHeight: 4,
  },
  barLabel: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    marginTop: SPACING.xs,
  },
  // Circular Progress
  circularContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circularBackground: {
    position: 'absolute',
  },
  circularTrack: {
    borderColor: COLORS.backgroundTertiary,
    position: 'absolute',
  },
  circularProgress: {
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  circularContent: {
    alignItems: 'center',
  },
  circularValue: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
  },
  circularLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  // Stat Card
  statCard: {
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    minWidth: 100,
  },
  statIcon: {
    marginBottom: SPACING.sm,
  },
  statValue: {
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  trendBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
    marginTop: SPACING.xs,
  },
  trendPositive: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
  },
  trendNegative: {
    backgroundColor: 'rgba(244, 67, 54, 0.2)',
  },
  trendText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    color: COLORS.success,
  },
  // Weekly Heatmap
  heatmapContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heatmapDay: {
    alignItems: 'center',
  },
  heatmapCell: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.xs,
  },
  heatmapCompleted: {
    backgroundColor: COLORS.primary,
  },
  heatmapEmpty: {
    backgroundColor: COLORS.backgroundTertiary,
  },
  heatmapLabel: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
  },
});
