import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { PRESET_WORKOUTS, WorkoutRoutine, Exercise } from '../constants/data';
import Button from '../components/Button';

export default function WorkoutDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { 
    getAllWorkouts, 
    favoriteWorkouts, 
    toggleFavoriteWorkout,
    logWorkout,
  } = useApp();

  const [workout, setWorkout] = useState<WorkoutRoutine | null>(null);
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [restTimer, setRestTimer] = useState(0);

  useEffect(() => {
    const allWorkouts = getAllWorkouts();
    const found = allWorkouts.find(w => w.id === id);
    if (found) {
      setWorkout(found);
    }
  }, [id]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isWorkoutActive && !isResting) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWorkoutActive, isResting]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isResting && restTimer > 0) {
      interval = setInterval(() => {
        setRestTimer(prev => {
          if (prev <= 1) {
            setIsResting(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isResting, restTimer]);

  if (!workout) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const isFavorite = favoriteWorkouts.includes(workout.id);
  const currentExercise = workout.exercises[currentExerciseIndex];

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startWorkout = () => {
    setIsWorkoutActive(true);
    setCurrentExerciseIndex(0);
    setTimer(0);
  };

  const nextExercise = () => {
    if (currentExerciseIndex < workout.exercises.length - 1) {
      setIsResting(true);
      setRestTimer(currentExercise.rest_sec);
      setCurrentExerciseIndex(prev => prev + 1);
    } else {
      completeWorkout();
    }
  };

  const completeWorkout = () => {
    setIsWorkoutActive(false);
    
    // Log the workout
    logWorkout({
      user_id: 'user',
      routine_id: workout.id,
      routine_title: workout.title,
      date: new Date().toISOString(),
      duration: Math.round(timer / 60),
      calories_burned: workout.calories,
    });

    Alert.alert(
      'Workout Complete!',
      `Great job! You burned approximately ${workout.calories} calories in ${formatTime(timer)}.`,
      [
        { text: 'View Progress', onPress: () => router.push('/(tabs)/progress') },
        { text: 'Done', onPress: () => router.back() },
      ]
    );
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Beginner': return COLORS.success;
      case 'Intermediate': return COLORS.warning;
      case 'Advanced': return COLORS.accent;
      default: return COLORS.primary;
    }
  };

  if (isWorkoutActive) {
    return (
      <View style={styles.activeWorkoutContainer}>
        {/* Header */}
        <View style={styles.activeHeader}>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => {
              Alert.alert(
                'End Workout?',
                'Are you sure you want to end this workout?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'End', style: 'destructive', onPress: () => setIsWorkoutActive(false) },
                ]
              );
            }}
          >
            <Ionicons name="close" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.activeTimer}>{formatTime(timer)}</Text>
          <View style={styles.progressIndicator}>
            <Text style={styles.progressText}>
              {currentExerciseIndex + 1}/{workout.exercises.length}
            </Text>
          </View>
        </View>

        {/* Rest Screen */}
        {isResting ? (
          <View style={styles.restContainer}>
            <Text style={styles.restLabel}>Rest</Text>
            <Text style={styles.restTimer}>{restTimer}</Text>
            <Text style={styles.nextUpLabel}>Next Up</Text>
            <Text style={styles.nextExerciseName}>
              {workout.exercises[currentExerciseIndex]?.name}
            </Text>
            <TouchableOpacity 
              style={styles.skipRestButton}
              onPress={() => {
                setIsResting(false);
                setRestTimer(0);
              }}
            >
              <Text style={styles.skipRestText}>Skip Rest</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Exercise Screen */
          <View style={styles.exerciseContainer}>
            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseName}>{currentExercise.name}</Text>
              {currentExercise.reps ? (
                <Text style={styles.exerciseReps}>
                  {currentExercise.sets} x {currentExercise.reps} reps
                </Text>
              ) : (
                <Text style={styles.exerciseReps}>
                  {currentExercise.sets} x {currentExercise.duration_sec}s
                </Text>
              )}
            </View>

            <View style={styles.exerciseProgress}>
              {workout.exercises.map((_, index) => (
                <View 
                  key={index}
                  style={[
                    styles.progressDot,
                    index <= currentExerciseIndex && styles.progressDotActive,
                  ]}
                />
              ))}
            </View>

            <Button
              title={currentExerciseIndex === workout.exercises.length - 1 ? 'Complete' : 'Next Exercise'}
              onPress={nextExercise}
              size="large"
              style={styles.nextButton}
            />
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Image */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: workout.image }} style={styles.headerImage} />
        <View style={styles.imageOverlay} />
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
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
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Workout Info */}
        <View style={styles.infoSection}>
          <View style={[styles.levelBadge, { backgroundColor: getLevelColor(workout.level) }]}>
            <Text style={styles.levelText}>{workout.level}</Text>
          </View>
          <Text style={styles.title}>{workout.title}</Text>
          <Text style={styles.description}>{workout.description}</Text>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={20} color={COLORS.primary} />
              <Text style={styles.metaValue}>{workout.duration_min}</Text>
              <Text style={styles.metaLabel}>min</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="flame-outline" size={20} color={COLORS.accent} />
              <Text style={styles.metaValue}>{workout.calories}</Text>
              <Text style={styles.metaLabel}>cal</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="barbell-outline" size={20} color={COLORS.success} />
              <Text style={styles.metaValue}>{workout.exercises.length}</Text>
              <Text style={styles.metaLabel}>exercises</Text>
            </View>
          </View>
        </View>

        {/* Exercises List */}
        <View style={styles.exercisesSection}>
          <Text style={styles.sectionTitle}>Exercises</Text>
          {workout.exercises.map((exercise, index) => (
            <View key={exercise.id} style={styles.exerciseItem}>
              <View style={styles.exerciseNumber}>
                <Text style={styles.exerciseNumberText}>{index + 1}</Text>
              </View>
              <View style={styles.exerciseDetails}>
                <Text style={styles.exerciseItemName}>{exercise.name}</Text>
                <Text style={styles.exerciseItemMeta}>
                  {exercise.sets} sets • {exercise.reps ? `${exercise.reps} reps` : `${exercise.duration_sec}s`} • {exercise.rest_sec}s rest
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Tags */}
        <View style={styles.tagsSection}>
          <Text style={styles.sectionTitle}>Tags</Text>
          <View style={styles.tagsContainer}>
            {workout.tags.map((tag, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Start Button */}
      <View style={styles.footer}>
        <Button
          title="Start Workout"
          onPress={startWorkout}
          size="large"
          style={styles.startButton}
          icon={<Ionicons name="play" size={20} color={COLORS.white} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
  },
  imageContainer: {
    height: 280,
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: SPACING.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteButton: {
    position: 'absolute',
    top: 50,
    right: SPACING.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    marginTop: -30,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
  },
  infoSection: {
    padding: SPACING.xl,
  },
  levelBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  levelText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  title: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: SPACING.sm,
  },
  description: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    lineHeight: 24,
    marginBottom: SPACING.lg,
  },
  metaRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
  },
  metaItem: {
    flex: 1,
    alignItems: 'center',
  },
  metaValue: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.white,
    marginTop: SPACING.xs,
  },
  metaLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
  exercisesSection: {
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: SPACING.md,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  exerciseNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  exerciseNumberText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
  },
  exerciseDetails: {
    flex: 1,
  },
  exerciseItemName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  exerciseItemMeta: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tagsSection: {
    paddingHorizontal: SPACING.xl,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: COLORS.backgroundTertiary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  tagText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SPACING.lg,
    paddingBottom: 40,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  startButton: {
    width: '100%',
  },
  // Active Workout Styles
  activeWorkoutContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  activeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.cardDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTimer: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
    color: COLORS.white,
  },
  progressIndicator: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
  },
  progressText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  restContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  restLabel: {
    fontSize: FONTS.sizes.xl,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  restTimer: {
    fontSize: 80,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: SPACING.xxl,
  },
  nextUpLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textMuted,
  },
  nextExerciseName: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
    color: COLORS.white,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  skipRestButton: {
    marginTop: SPACING.xxl,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
  },
  skipRestText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  exerciseContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  exerciseInfo: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  exerciseName: {
    fontSize: FONTS.sizes.hero,
    fontWeight: '800',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  exerciseReps: {
    fontSize: FONTS.sizes.xxl,
    color: COLORS.primary,
    fontWeight: '600',
  },
  exerciseProgress: {
    flexDirection: 'row',
    marginBottom: SPACING.xxl,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.backgroundTertiary,
    marginHorizontal: 4,
  },
  progressDotActive: {
    backgroundColor: COLORS.primary,
  },
  nextButton: {
    width: '100%',
  },
});
