import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, BORDER_RADIUS, IMAGES } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { AVAILABLE_EXERCISES, Exercise, WorkoutRoutine } from '../constants/data';
import Button from '../components/Button';

export default function CreateWorkoutScreen() {
  const router = useRouter();
  const { addCustomWorkout } = useApp();
  
  const [title, setTitle] = useState('');
  const [selectedExercises, setSelectedExercises] = useState<Exercise[]>([]);
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredExercises = AVAILABLE_EXERCISES.filter(ex => 
    ex.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addExercise = (exercise: Exercise) => {
    const newExercise = { ...exercise, id: `custom-${Date.now()}-${Math.random()}` };
    setSelectedExercises([...selectedExercises, newExercise]);
    setShowExerciseModal(false);
    setSearchQuery('');
  };

  const removeExercise = (index: number) => {
    setSelectedExercises(selectedExercises.filter((_, i) => i !== index));
  };

  const updateExercise = (index: number, field: string, value: number) => {
    const updated = [...selectedExercises];
    updated[index] = { ...updated[index], [field]: value };
    setSelectedExercises(updated);
  };

  const calculateDuration = () => {
    let totalSeconds = 0;
    selectedExercises.forEach(ex => {
      const exerciseTime = ex.duration_sec || (ex.reps || 10) * 3; // Estimate 3 seconds per rep
      totalSeconds += (exerciseTime + ex.rest_sec) * ex.sets;
    });
    return Math.round(totalSeconds / 60);
  };

  const calculateCalories = () => {
    // Rough estimate: 5-8 calories per minute of exercise
    return Math.round(calculateDuration() * 7);
  };

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a workout title');
      return;
    }
    if (selectedExercises.length === 0) {
      Alert.alert('Error', 'Please add at least one exercise');
      return;
    }

    const newWorkout: WorkoutRoutine = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      level: 'Custom',
      duration_min: calculateDuration(),
      calories: calculateCalories(),
      description: `Custom workout with ${selectedExercises.length} exercises`,
      image: IMAGES.workouts[Math.floor(Math.random() * IMAGES.workouts.length)],
      source: 'user',
      tags: ['Custom', 'My Routine'],
      exercises: selectedExercises,
    };

    addCustomWorkout(newWorkout);
    Alert.alert(
      'Success',
      'Your custom routine has been saved!',
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  if (showExerciseModal) {
    return (
      <View style={styles.container}>
        <View style={styles.modalHeader}>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => {
              setShowExerciseModal(false);
              setSearchQuery('');
            }}
          >
            <Ionicons name="close" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Add Exercise</Text>
          <View style={{ width: 44 }} />
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search exercises..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ScrollView style={styles.exerciseList}>
          {filteredExercises.map((exercise) => (
            <TouchableOpacity
              key={exercise.id}
              style={styles.exerciseOption}
              onPress={() => addExercise(exercise)}
            >
              <View style={styles.exerciseOptionIcon}>
                <Ionicons name="barbell" size={20} color={COLORS.primary} />
              </View>
              <View style={styles.exerciseOptionContent}>
                <Text style={styles.exerciseOptionName}>{exercise.name}</Text>
                <Text style={styles.exerciseOptionMeta}>
                  {exercise.sets} sets • {exercise.reps ? `${exercise.reps} reps` : `${exercise.duration_sec}s`}
                </Text>
              </View>
              <Ionicons name="add-circle" size={24} color={COLORS.primary} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  }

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
        <Text style={styles.headerTitle}>Create Routine</Text>
        <TouchableOpacity onPress={handleSave}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Title Input */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Routine Name</Text>
          <TextInput
            style={styles.titleInput}
            placeholder="Enter routine name"
            placeholderTextColor={COLORS.textMuted}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Stats Preview */}
        <View style={styles.statsPreview}>
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={20} color={COLORS.primary} />
            <Text style={styles.statValue}>{calculateDuration()}</Text>
            <Text style={styles.statLabel}>min</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="flame-outline" size={20} color={COLORS.accent} />
            <Text style={styles.statValue}>{calculateCalories()}</Text>
            <Text style={styles.statLabel}>cal</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="barbell-outline" size={20} color={COLORS.success} />
            <Text style={styles.statValue}>{selectedExercises.length}</Text>
            <Text style={styles.statLabel}>exercises</Text>
          </View>
        </View>

        {/* Exercises */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Exercises</Text>
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => setShowExerciseModal(true)}
            >
              <Ionicons name="add" size={20} color={COLORS.white} />
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          {selectedExercises.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="barbell-outline" size={48} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>No exercises added yet</Text>
              <Text style={styles.emptySubtext}>
                Tap "Add" to start building your routine
              </Text>
            </View>
          ) : (
            selectedExercises.map((exercise, index) => (
              <View key={exercise.id} style={styles.exerciseCard}>
                <View style={styles.exerciseHeader}>
                  <View style={styles.exerciseNumber}>
                    <Text style={styles.exerciseNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.exerciseName}>{exercise.name}</Text>
                  <TouchableOpacity onPress={() => removeExercise(index)}>
                    <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.exerciseControls}>
                  <View style={styles.controlItem}>
                    <Text style={styles.controlLabel}>Sets</Text>
                    <View style={styles.controlInput}>
                      <TouchableOpacity 
                        style={styles.controlButton}
                        onPress={() => updateExercise(index, 'sets', Math.max(1, exercise.sets - 1))}
                      >
                        <Ionicons name="remove" size={16} color={COLORS.white} />
                      </TouchableOpacity>
                      <Text style={styles.controlValue}>{exercise.sets}</Text>
                      <TouchableOpacity 
                        style={styles.controlButton}
                        onPress={() => updateExercise(index, 'sets', exercise.sets + 1)}
                      >
                        <Ionicons name="add" size={16} color={COLORS.white} />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.controlItem}>
                    <Text style={styles.controlLabel}>
                      {exercise.reps !== undefined ? 'Reps' : 'Duration'}
                    </Text>
                    <View style={styles.controlInput}>
                      <TouchableOpacity 
                        style={styles.controlButton}
                        onPress={() => {
                          const field = exercise.reps !== undefined ? 'reps' : 'duration_sec';
                          const current = exercise.reps || exercise.duration_sec || 10;
                          updateExercise(index, field, Math.max(1, current - (exercise.reps !== undefined ? 1 : 5)));
                        }}
                      >
                        <Ionicons name="remove" size={16} color={COLORS.white} />
                      </TouchableOpacity>
                      <Text style={styles.controlValue}>
                        {exercise.reps || exercise.duration_sec}{exercise.reps === undefined ? 's' : ''}
                      </Text>
                      <TouchableOpacity 
                        style={styles.controlButton}
                        onPress={() => {
                          const field = exercise.reps !== undefined ? 'reps' : 'duration_sec';
                          const current = exercise.reps || exercise.duration_sec || 10;
                          updateExercise(index, field, current + (exercise.reps !== undefined ? 1 : 5));
                        }}
                      >
                        <Ionicons name="add" size={16} color={COLORS.white} />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.controlItem}>
                    <Text style={styles.controlLabel}>Rest</Text>
                    <View style={styles.controlInput}>
                      <TouchableOpacity 
                        style={styles.controlButton}
                        onPress={() => updateExercise(index, 'rest_sec', Math.max(0, exercise.rest_sec - 5))}
                      >
                        <Ionicons name="remove" size={16} color={COLORS.white} />
                      </TouchableOpacity>
                      <Text style={styles.controlValue}>{exercise.rest_sec}s</Text>
                      <TouchableOpacity 
                        style={styles.controlButton}
                        onPress={() => updateExercise(index, 'rest_sec', exercise.rest_sec + 5)}
                      >
                        <Ionicons name="add" size={16} color={COLORS.white} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <Button
          title="Save Routine"
          onPress={handleSave}
          size="large"
          style={styles.saveButton}
          disabled={!title.trim() || selectedExercises.length === 0}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  },
  headerTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.white,
  },
  saveText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.primary,
  },
  content: {
    flex: 1,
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
    marginBottom: SPACING.sm,
  },
  titleInput: {
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statsPreview: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.white,
    marginTop: SPACING.xs,
  },
  statLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    marginLeft: 4,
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
  exerciseCard: {
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  exerciseNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  exerciseNumberText: {
    color: COLORS.white,
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
  },
  exerciseName: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  exerciseControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  controlItem: {
    alignItems: 'center',
  },
  controlLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  controlInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundTertiary,
    borderRadius: BORDER_RADIUS.md,
    padding: 4,
  },
  controlButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlValue: {
    color: COLORS.white,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'center',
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
  saveButton: {
    width: '100%',
  },
  // Modal styles
  modalHeader: {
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
  modalTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.white,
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
  exerciseList: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  exerciseOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  exerciseOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(108, 99, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  exerciseOptionContent: {
    flex: 1,
  },
  exerciseOptionName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  exerciseOptionMeta: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
