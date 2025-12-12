import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { useApp } from '../context/AppContext';
import ProgressChart, { CircularProgress, StatCard, WeeklyHeatmap } from '../components/ProgressChart';

type TimeRange = 'week' | 'month' | 'year';

export default function ProgressScreen() {
  const { workoutLogs, userProfile } = useApp();
  const [timeRange, setTimeRange] = useState<TimeRange>('week');

  // Calculate stats based on time range
  const stats = useMemo(() => {
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    const filteredLogs = workoutLogs.filter(log => new Date(log.date) >= startDate);
    
    const totalWorkouts = filteredLogs.length;
    const totalCalories = filteredLogs.reduce((sum, log) => sum + log.calories_burned, 0);
    const totalMinutes = filteredLogs.reduce((sum, log) => sum + log.duration, 0);
    const avgDuration = totalWorkouts > 0 ? Math.round(totalMinutes / totalWorkouts) : 0;

    return {
      totalWorkouts,
      totalCalories,
      totalMinutes,
      avgDuration,
    };
  }, [workoutLogs, timeRange]);

  // Generate chart data
  const chartData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const now = new Date();
    
    return days.map((day, index) => {
      const date = new Date();
      date.setDate(now.getDate() - (6 - index));
      
      const dayLogs = workoutLogs.filter(log => {
        const logDate = new Date(log.date);
        return logDate.toDateString() === date.toDateString();
      });
      
      return {
        label: day,
        value: dayLogs.reduce((sum, log) => sum + log.calories_burned, 0),
      };
    });
  }, [workoutLogs]);

  // Weekly heatmap data
  const heatmapData = useMemo(() => {
    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const now = new Date();
    
    return days.map((day, index) => {
      const date = new Date();
      date.setDate(now.getDate() - (6 - index));
      
      const hasWorkout = workoutLogs.some(log => {
        const logDate = new Date(log.date);
        return logDate.toDateString() === date.toDateString();
      });
      
      return { day, completed: hasWorkout };
    });
  }, [workoutLogs]);

  // Weekly goal progress (assuming 5 workouts per week goal)
  const weeklyGoal = 5;
  const weeklyProgress = Math.min((stats.totalWorkouts / weeklyGoal) * 100, 100);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Progress</Text>
        <TouchableOpacity style={styles.calendarButton}>
          <Ionicons name="calendar" size={24} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Time Range Selector */}
        <View style={styles.timeRangeContainer}>
          {(['week', 'month', 'year'] as TimeRange[]).map((range) => (
            <TouchableOpacity
              key={range}
              style={[styles.timeRangeButton, timeRange === range && styles.timeRangeButtonActive]}
              onPress={() => setTimeRange(range)}
            >
              <Text style={[styles.timeRangeText, timeRange === range && styles.timeRangeTextActive]}>
                {range.charAt(0).toUpperCase() + range.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Stats Overview */}
        <View style={styles.statsRow}>
          <StatCard
            icon={<Ionicons name="fitness" size={24} color={COLORS.primary} />}
            value={stats.totalWorkouts.toString()}
            label="Workouts"
            trend={{ value: 12, isPositive: true }}
          />
          <StatCard
            icon={<Ionicons name="flame" size={24} color={COLORS.accent} />}
            value={stats.totalCalories.toLocaleString()}
            label="Calories"
            trend={{ value: 8, isPositive: true }}
          />
          <StatCard
            icon={<Ionicons name="time" size={24} color={COLORS.success} />}
            value={stats.totalMinutes.toString()}
            label="Minutes"
          />
        </View>

        {/* Weekly Goal */}
        <View style={styles.goalCard}>
          <View style={styles.goalHeader}>
            <Text style={styles.goalTitle}>Weekly Goal</Text>
            <Text style={styles.goalSubtitle}>
              {stats.totalWorkouts}/{weeklyGoal} workouts
            </Text>
          </View>
          <View style={styles.goalContent}>
            <CircularProgress
              progress={weeklyProgress}
              size={100}
              strokeWidth={8}
              value={`${Math.round(weeklyProgress)}%`}
              label="Complete"
              color={COLORS.primary}
            />
            <View style={styles.goalDetails}>
              <View style={styles.goalDetailItem}>
                <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                <Text style={styles.goalDetailText}>
                  {stats.totalWorkouts} completed
                </Text>
              </View>
              <View style={styles.goalDetailItem}>
                <Ionicons name="time-outline" size={20} color={COLORS.textSecondary} />
                <Text style={styles.goalDetailText}>
                  {weeklyGoal - stats.totalWorkouts} remaining
                </Text>
              </View>
              <View style={styles.goalDetailItem}>
                <Ionicons name="trending-up" size={20} color={COLORS.primary} />
                <Text style={styles.goalDetailText}>
                  {stats.avgDuration} min avg
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Weekly Activity */}
        <View style={styles.activityCard}>
          <Text style={styles.cardTitle}>This Week</Text>
          <WeeklyHeatmap data={heatmapData} />
        </View>

        {/* Calories Chart */}
        <ProgressChart
          data={chartData}
          title="Calories Burned"
          unit=" cal"
        />

        {/* Recent Workouts */}
        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Recent Workouts</Text>
          {workoutLogs.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="barbell-outline" size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>No workouts logged yet</Text>
              <Text style={styles.emptySubtext}>
                Complete a workout to see your progress here
              </Text>
            </View>
          ) : (
            workoutLogs.slice(0, 5).map((log) => (
              <View key={log.id} style={styles.logItem}>
                <View style={styles.logIcon}>
                  <Ionicons name="fitness" size={20} color={COLORS.primary} />
                </View>
                <View style={styles.logContent}>
                  <Text style={styles.logTitle}>{log.routine_title}</Text>
                  <Text style={styles.logMeta}>
                    {new Date(log.date).toLocaleDateString()} • {log.duration} min
                  </Text>
                </View>
                <View style={styles.logCalories}>
                  <Ionicons name="flame" size={14} color={COLORS.accent} />
                  <Text style={styles.logCaloriesText}>{log.calories_burned}</Text>
                </View>
              </View>
            ))
          )}
        </View>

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
  calendarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.cardDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  timeRangeContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
  },
  timeRangeButtonActive: {
    backgroundColor: COLORS.primary,
  },
  timeRangeText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  timeRangeTextActive: {
    color: COLORS.white,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  goalCard: {
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  goalTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.white,
  },
  goalSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  goalContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  goalDetails: {
    flex: 1,
    marginLeft: SPACING.xl,
  },
  goalDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  goalDetailText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
  activityCard: {
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  cardTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: SPACING.md,
  },
  recentSection: {
    marginTop: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: SPACING.md,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  emptySubtext: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  logItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  logIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(108, 99, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  logContent: {
    flex: 1,
  },
  logTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  logMeta: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  logCalories: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 101, 132, 0.2)',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
  },
  logCaloriesText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.accent,
    marginLeft: 4,
  },
});
