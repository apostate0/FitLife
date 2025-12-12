import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import Button from '../components/Button';
import { useApp } from '../context/AppContext';
import { Gender, Goal, ActivityLevel, GOAL_OPTIONS, ACTIVITY_LEVEL_OPTIONS } from '../constants/data';

type Step = 'gender' | 'measurements' | 'goal' | 'activity';

export default function ProfileSetupScreen() {
  const router = useRouter();
  const { setupProfile } = useApp();
  const [step, setStep] = useState<Step>('gender');
  const [gender, setGender] = useState<Gender | null>(null);
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [goal, setGoal] = useState<Goal | null>(null);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel | null>(null);

  const steps: Step[] = ['gender', 'measurements', 'goal', 'activity'];
  const currentStepIndex = steps.indexOf(step);
  const progress = ((currentStepIndex + 1) / steps.length) * 100;

  const handleNext = () => {
    if (step === 'gender' && !gender) {
      Alert.alert('Required', 'Please select your gender');
      return;
    }
    if (step === 'measurements') {
      if (!age || !weight || !height) {
        Alert.alert('Required', 'Please fill in all measurements');
        return;
      }
    }
    if (step === 'goal' && !goal) {
      Alert.alert('Required', 'Please select your fitness goal');
      return;
    }
    if (step === 'activity' && !activityLevel) {
      Alert.alert('Required', 'Please select your activity level');
      return;
    }

    const currentIndex = steps.indexOf(step);
    if (currentIndex < steps.length - 1) {
      setStep(steps[currentIndex + 1]);
    } else {
      // Complete setup
      setupProfile({
        gender: gender!,
        age: parseInt(age),
        weight_kg: parseFloat(weight),
        height_cm: parseInt(height),
        goal: goal!,
        activity_level: activityLevel!,
      });
      router.replace('/(tabs)/home');
    }
  };

  const handleBack = () => {
    const currentIndex = steps.indexOf(step);
    if (currentIndex > 0) {
      setStep(steps[currentIndex - 1]);
    }
  };

  const renderGenderStep = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>What's your gender?</Text>
      <Text style={styles.stepSubtitle}>This helps us personalize your experience</Text>
      
      <View style={styles.genderOptions}>
        {[
          { value: 'male', label: 'Male', icon: 'male' },
          { value: 'female', label: 'Female', icon: 'female' },
          { value: 'other', label: 'Other', icon: 'person' },
        ].map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.genderOption,
              gender === option.value && styles.genderOptionSelected,
            ]}
            onPress={() => setGender(option.value as Gender)}
          >
            <Ionicons 
              name={option.icon as any} 
              size={40} 
              color={gender === option.value ? COLORS.white : COLORS.textSecondary} 
            />
            <Text style={[
              styles.genderLabel,
              gender === option.value && styles.genderLabelSelected,
            ]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderMeasurementsStep = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Your measurements</Text>
      <Text style={styles.stepSubtitle}>Help us calculate your fitness metrics</Text>
      
      <View style={styles.measurementInputs}>
        <View style={styles.measurementInput}>
          <Text style={styles.inputLabel}>Age</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="25"
              placeholderTextColor={COLORS.textMuted}
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
            />
            <Text style={styles.inputUnit}>years</Text>
          </View>
        </View>

        <View style={styles.measurementInput}>
          <Text style={styles.inputLabel}>Weight</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="70"
              placeholderTextColor={COLORS.textMuted}
              value={weight}
              onChangeText={setWeight}
              keyboardType="decimal-pad"
            />
            <Text style={styles.inputUnit}>kg</Text>
          </View>
        </View>

        <View style={styles.measurementInput}>
          <Text style={styles.inputLabel}>Height</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="175"
              placeholderTextColor={COLORS.textMuted}
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
            />
            <Text style={styles.inputUnit}>cm</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderGoalStep = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>What's your goal?</Text>
      <Text style={styles.stepSubtitle}>We'll customize your workout plan</Text>
      
      <View style={styles.goalOptions}>
        {GOAL_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.goalOption,
              goal === option.value && styles.goalOptionSelected,
            ]}
            onPress={() => setGoal(option.value as Goal)}
          >
            <View style={[
              styles.goalIcon,
              goal === option.value && styles.goalIconSelected,
            ]}>
              <Ionicons 
                name={option.icon as any} 
                size={24} 
                color={goal === option.value ? COLORS.white : COLORS.primary} 
              />
            </View>
            <Text style={[
              styles.goalLabel,
              goal === option.value && styles.goalLabelSelected,
            ]}>
              {option.label}
            </Text>
            {goal === option.value && (
              <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderActivityStep = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Activity level?</Text>
      <Text style={styles.stepSubtitle}>How active are you currently?</Text>
      
      <View style={styles.activityOptions}>
        {ACTIVITY_LEVEL_OPTIONS.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.activityOption,
              activityLevel === option.value && styles.activityOptionSelected,
            ]}
            onPress={() => setActivityLevel(option.value as ActivityLevel)}
          >
            <View style={styles.activityContent}>
              <Text style={[
                styles.activityLabel,
                activityLevel === option.value && styles.activityLabelSelected,
              ]}>
                {option.label}
              </Text>
              <Text style={styles.activityDescription}>{option.description}</Text>
            </View>
            {activityLevel === option.value && (
              <Ionicons name="checkmark-circle" size={24} color={COLORS.primary} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderStep = () => {
    switch (step) {
      case 'gender':
        return renderGenderStep();
      case 'measurements':
        return renderMeasurementsStep();
      case 'goal':
        return renderGoalStep();
      case 'activity':
        return renderActivityStep();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {currentStepIndex > 0 && (
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
        )}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>
            Step {currentStepIndex + 1} of {steps.length}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.skipButton}
          onPress={() => router.replace('/(tabs)/home')}
        >
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderStep()}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title={step === 'activity' ? 'Complete Setup' : 'Continue'}
          onPress={handleNext}
          size="large"
          style={styles.continueButton}
          icon={
            <Ionicons 
              name={step === 'activity' ? 'checkmark' : 'arrow-forward'} 
              size={20} 
              color={COLORS.white} 
            />
          }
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
    paddingTop: 50,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.cardDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  progressContainer: {
    flex: 1,
  },
  progressBar: {
    height: 4,
    backgroundColor: COLORS.backgroundTertiary,
    borderRadius: 2,
    marginBottom: SPACING.xs,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  progressText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.xs,
  },
  skipButton: {
    marginLeft: SPACING.md,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  skipText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.sm,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: SPACING.sm,
  },
  stepSubtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xxl,
  },
  // Gender step
  genderOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  genderOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    marginHorizontal: SPACING.xs,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  genderOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(108, 99, 255, 0.15)',
  },
  genderLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    marginTop: SPACING.md,
  },
  genderLabelSelected: {
    color: COLORS.white,
  },
  // Measurements step
  measurementInputs: {
    gap: SPACING.lg,
  },
  measurementInput: {
    marginBottom: SPACING.md,
  },
  inputLabel: {
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    flex: 1,
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.xl,
    fontWeight: '600',
    paddingVertical: SPACING.lg,
  },
  inputUnit: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
  },
  // Goal step
  goalOptions: {
    gap: SPACING.md,
  },
  goalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: SPACING.sm,
  },
  goalOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(108, 99, 255, 0.15)',
  },
  goalIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(108, 99, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  goalIconSelected: {
    backgroundColor: COLORS.primary,
  },
  goalLabel: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
  },
  goalLabelSelected: {
    color: COLORS.white,
  },
  // Activity step
  activityOptions: {
    gap: SPACING.md,
  },
  activityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: SPACING.sm,
  },
  activityOptionSelected: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(108, 99, 255, 0.15)',
  },
  activityContent: {
    flex: 1,
  },
  activityLabel: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    marginBottom: 2,
  },
  activityLabelSelected: {
    color: COLORS.white,
  },
  activityDescription: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
  },
  footer: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: 40,
    paddingTop: SPACING.lg,
  },
  continueButton: {
    width: '100%',
  },
});
