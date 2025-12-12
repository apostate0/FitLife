import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  UserProfile, 
  WorkoutRoutine, 
  WorkoutLog, 
  Gender, 
  Goal, 
  ActivityLevel,
  PRESET_WORKOUTS 
} from '../constants/data';

interface AppState {
  // Auth state
  isAuthenticated: boolean;
  isOnboarded: boolean;
  
  // User profile
  userProfile: UserProfile | null;
  
  // Workouts
  customWorkouts: WorkoutRoutine[];
  workoutLogs: WorkoutLog[];
  
  // Favorites
  favoriteWorkouts: string[];
  favoriteArticles: string[];
  favoriteMeals: string[];
  
  // Notifications
  notificationsEnabled: boolean;
  workoutReminders: boolean;
  
  // Challenges
  enrolledChallenges: string[];
  challengeProgress: Record<string, number>;
}

interface AppContextType extends AppState {
  // Auth actions
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  completeOnboarding: () => void;
  
  // Profile actions
  updateProfile: (profile: Partial<UserProfile>) => void;
  setupProfile: (data: {
    gender: Gender;
    age: number;
    weight_kg: number;
    height_cm: number;
    goal: Goal;
    activity_level: ActivityLevel;
  }) => void;
  
  // Workout actions
  addCustomWorkout: (workout: WorkoutRoutine) => void;
  deleteCustomWorkout: (id: string) => void;
  logWorkout: (log: Omit<WorkoutLog, 'id'>) => void;
  
  // Favorites actions
  toggleFavoriteWorkout: (id: string) => void;
  toggleFavoriteArticle: (id: string) => void;
  toggleFavoriteMeal: (id: string) => void;
  
  // Notification actions
  toggleNotifications: (enabled: boolean) => void;
  toggleWorkoutReminders: (enabled: boolean) => void;
  
  // Challenge actions
  enrollInChallenge: (id: string) => void;
  updateChallengeProgress: (id: string, progress: number) => void;
  
  // Get all workouts (preset + custom)
  getAllWorkouts: () => WorkoutRoutine[];
}

const defaultState: AppState = {
  isAuthenticated: false,
  isOnboarded: false,
  userProfile: null,
  customWorkouts: [],
  workoutLogs: [],
  favoriteWorkouts: [],
  favoriteArticles: [],
  favoriteMeals: [],
  notificationsEnabled: true,
  workoutReminders: true,
  enrolledChallenges: [],
  challengeProgress: {},
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = '@fitlife_app_state';

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);

  // Load state from AsyncStorage on mount
  useEffect(() => {
    loadState();
  }, []);

  // Save state to AsyncStorage whenever it changes
  useEffect(() => {
    saveState();
  }, [state]);

  const loadState = async () => {
    try {
      const savedState = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedState) {
        setState(JSON.parse(savedState));
      }
    } catch (error) {
      console.error('Error loading state:', error);
    }
  };

  const saveState = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Error saving state:', error);
    }
  };

  // Auth actions
  const login = async (email: string, password: string): Promise<boolean> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // For demo, accept any valid email format
    if (email && password.length >= 6) {
      setState(prev => ({
        ...prev,
        isAuthenticated: true,
        userProfile: prev.userProfile || {
          id: Date.now().toString(),
          email,
          name: email.split('@')[0],
          gender: 'other',
          age: 25,
          weight_kg: 70,
          height_cm: 170,
          goal: 'stay_fit',
          activity_level: 'moderate',
          favorites: [],
          created_at: new Date().toISOString(),
        },
      }));
      return true;
    }
    return false;
  };

  const signup = async (email: string, password: string, name: string): Promise<boolean> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (email && password.length >= 6 && name) {
      setState(prev => ({
        ...prev,
        isAuthenticated: true,
        userProfile: {
          id: Date.now().toString(),
          email,
          name,
          gender: 'other',
          age: 25,
          weight_kg: 70,
          height_cm: 170,
          goal: 'stay_fit',
          activity_level: 'moderate',
          favorites: [],
          created_at: new Date().toISOString(),
        },
      }));
      return true;
    }
    return false;
  };

  const logout = () => {
    setState(prev => ({
      ...prev,
      isAuthenticated: false,
    }));
  };

  const completeOnboarding = () => {
    setState(prev => ({ ...prev, isOnboarded: true }));
  };

  // Profile actions
  const updateProfile = (profile: Partial<UserProfile>) => {
    setState(prev => ({
      ...prev,
      userProfile: prev.userProfile ? { ...prev.userProfile, ...profile } : null,
    }));
  };

  const setupProfile = (data: {
    gender: Gender;
    age: number;
    weight_kg: number;
    height_cm: number;
    goal: Goal;
    activity_level: ActivityLevel;
  }) => {
    setState(prev => ({
      ...prev,
      userProfile: prev.userProfile ? { ...prev.userProfile, ...data } : null,
    }));
  };

  // Workout actions
  const addCustomWorkout = (workout: WorkoutRoutine) => {
    setState(prev => ({
      ...prev,
      customWorkouts: [...prev.customWorkouts, { ...workout, id: Date.now().toString(), source: 'user' }],
    }));
  };

  const deleteCustomWorkout = (id: string) => {
    setState(prev => ({
      ...prev,
      customWorkouts: prev.customWorkouts.filter(w => w.id !== id),
    }));
  };

  const logWorkout = (log: Omit<WorkoutLog, 'id'>) => {
    setState(prev => ({
      ...prev,
      workoutLogs: [...prev.workoutLogs, { ...log, id: Date.now().toString() }],
    }));
  };

  // Favorites actions
  const toggleFavoriteWorkout = (id: string) => {
    setState(prev => ({
      ...prev,
      favoriteWorkouts: prev.favoriteWorkouts.includes(id)
        ? prev.favoriteWorkouts.filter(fid => fid !== id)
        : [...prev.favoriteWorkouts, id],
    }));
  };

  const toggleFavoriteArticle = (id: string) => {
    setState(prev => ({
      ...prev,
      favoriteArticles: prev.favoriteArticles.includes(id)
        ? prev.favoriteArticles.filter(fid => fid !== id)
        : [...prev.favoriteArticles, id],
    }));
  };

  const toggleFavoriteMeal = (id: string) => {
    setState(prev => ({
      ...prev,
      favoriteMeals: prev.favoriteMeals.includes(id)
        ? prev.favoriteMeals.filter(fid => fid !== id)
        : [...prev.favoriteMeals, id],
    }));
  };

  // Notification actions
  const toggleNotifications = (enabled: boolean) => {
    setState(prev => ({ ...prev, notificationsEnabled: enabled }));
  };

  const toggleWorkoutReminders = (enabled: boolean) => {
    setState(prev => ({ ...prev, workoutReminders: enabled }));
  };

  // Challenge actions
  const enrollInChallenge = (id: string) => {
    setState(prev => ({
      ...prev,
      enrolledChallenges: prev.enrolledChallenges.includes(id)
        ? prev.enrolledChallenges.filter(cid => cid !== id)
        : [...prev.enrolledChallenges, id],
      challengeProgress: {
        ...prev.challengeProgress,
        [id]: prev.challengeProgress[id] || 0,
      },
    }));
  };

  const updateChallengeProgress = (id: string, progress: number) => {
    setState(prev => ({
      ...prev,
      challengeProgress: { ...prev.challengeProgress, [id]: progress },
    }));
  };

  // Get all workouts
  const getAllWorkouts = (): WorkoutRoutine[] => {
    return [...PRESET_WORKOUTS, ...state.customWorkouts];
  };

  const value: AppContextType = {
    ...state,
    login,
    signup,
    logout,
    completeOnboarding,
    updateProfile,
    setupProfile,
    addCustomWorkout,
    deleteCustomWorkout,
    logWorkout,
    toggleFavoriteWorkout,
    toggleFavoriteArticle,
    toggleFavoriteMeal,
    toggleNotifications,
    toggleWorkoutReminders,
    enrollInChallenge,
    updateChallengeProgress,
    getAllWorkouts,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
