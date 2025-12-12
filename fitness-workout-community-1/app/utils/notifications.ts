import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Notification types
export type NotificationType = 
  | 'workout_reminder' 
  | 'motivational' 
  | 'challenge' 
  | 'streak' 
  | 'achievement'
  | 'system';

export interface NotificationPreferences {
  workoutReminders: boolean;
  motivationalMessages: boolean;
  challengeUpdates: boolean;
  streakReminders: boolean;
  achievementAlerts: boolean;
  systemNotifications: boolean;
  reminderTime: string; // HH:MM format
  reminderDays: number[]; // 0-6, Sunday-Saturday
}

export const DEFAULT_PREFERENCES: NotificationPreferences = {
  workoutReminders: true,
  motivationalMessages: true,
  challengeUpdates: true,
  streakReminders: true,
  achievementAlerts: true,
  systemNotifications: true,
  reminderTime: '08:00',
  reminderDays: [1, 2, 3, 4, 5], // Monday-Friday
};

const PREFERENCES_KEY = '@fitlife_notification_preferences';
const SCHEDULED_IDS_KEY = '@fitlife_scheduled_notification_ids';

// Motivational messages
const MOTIVATIONAL_MESSAGES = [
  { title: 'Stay Strong! 💪', body: 'Every workout counts. Let\'s crush it today!' },
  { title: 'You Got This!', body: 'Remember why you started. Your goals are waiting!' },
  { title: 'Rise & Grind', body: 'A new day, a new opportunity to be better than yesterday.' },
  { title: 'Keep Moving!', body: 'Progress is progress, no matter how small.' },
  { title: 'Champion Mindset', body: 'Champions are made when no one is watching.' },
  { title: 'Push Your Limits', body: 'The only bad workout is the one that didn\'t happen.' },
  { title: 'Stay Consistent', body: 'Consistency beats intensity. Show up for yourself!' },
  { title: 'Believe in Yourself', body: 'You\'re stronger than you think. Prove it today!' },
];

// Request permissions
export async function requestNotificationPermissions(): Promise<boolean> {
  if (!Device.isDevice) {
    console.log('Notifications require a physical device');
    return false;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Failed to get push token for push notification!');
    return false;
  }

  // Configure Android channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('workout-reminders', {
      name: 'Workout Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6C63FF',
    });

    await Notifications.setNotificationChannelAsync('motivational', {
      name: 'Motivational Messages',
      importance: Notifications.AndroidImportance.DEFAULT,
    });

    await Notifications.setNotificationChannelAsync('challenges', {
      name: 'Challenge Updates',
      importance: Notifications.AndroidImportance.HIGH,
    });

    await Notifications.setNotificationChannelAsync('general', {
      name: 'General Notifications',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  return true;
}

// Get push token
export async function getPushToken(): Promise<string | null> {
  try {
    const token = await Notifications.getExpoPushTokenAsync({
      projectId: 'your-project-id', // Replace with actual project ID
    });
    return token.data;
  } catch (error) {
    console.error('Error getting push token:', error);
    return null;
  }
}

// Save preferences
export async function saveNotificationPreferences(
  preferences: NotificationPreferences
): Promise<void> {
  try {
    await AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
  } catch (error) {
    console.error('Error saving notification preferences:', error);
  }
}

// Load preferences
export async function loadNotificationPreferences(): Promise<NotificationPreferences> {
  try {
    const stored = await AsyncStorage.getItem(PREFERENCES_KEY);
    if (stored) {
      return { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) };
    }
  } catch (error) {
    console.error('Error loading notification preferences:', error);
  }
  return DEFAULT_PREFERENCES;
}

// Save scheduled notification IDs
async function saveScheduledIds(ids: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(SCHEDULED_IDS_KEY, JSON.stringify(ids));
  } catch (error) {
    console.error('Error saving scheduled IDs:', error);
  }
}

// Load scheduled notification IDs
async function loadScheduledIds(): Promise<string[]> {
  try {
    const stored = await AsyncStorage.getItem(SCHEDULED_IDS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading scheduled IDs:', error);
  }
  return [];
}

// Cancel all scheduled notifications
export async function cancelAllScheduledNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await saveScheduledIds([]);
  } catch (error) {
    console.error('Error canceling notifications:', error);
  }
}

// Schedule workout reminder
export async function scheduleWorkoutReminder(
  time: string, // HH:MM format
  days: number[], // 0-6, Sunday-Saturday
  customMessage?: string
): Promise<string[]> {
  const scheduledIds: string[] = [];
  const [hours, minutes] = time.split(':').map(Number);

  for (const day of days) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: customMessage ? 'Workout Reminder' : '🏋️ Time to Work Out!',
        body: customMessage || 'Your scheduled workout is waiting. Let\'s get moving!',
        data: { type: 'workout_reminder', day },
        sound: true,
      },
      trigger: {
        weekday: day + 1, // Expo uses 1-7 (Sunday-Saturday)
        hour: hours,
        minute: minutes,
        repeats: true,
      },
    });
    scheduledIds.push(id);
  }

  // Save IDs for later management
  const existingIds = await loadScheduledIds();
  await saveScheduledIds([...existingIds, ...scheduledIds]);

  return scheduledIds;
}

// Schedule a one-time notification
export async function scheduleOneTimeNotification(
  title: string,
  body: string,
  triggerDate: Date,
  type: NotificationType = 'system'
): Promise<string> {
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: { type },
      sound: true,
    },
    trigger: triggerDate,
  });

  const existingIds = await loadScheduledIds();
  await saveScheduledIds([...existingIds, id]);

  return id;
}

// Send immediate notification
export async function sendImmediateNotification(
  title: string,
  body: string,
  type: NotificationType = 'system'
): Promise<string> {
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: { type },
      sound: true,
    },
    trigger: null, // Immediate
  });

  return id;
}

// Send random motivational message
export async function sendMotivationalMessage(): Promise<string> {
  const message = MOTIVATIONAL_MESSAGES[
    Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)
  ];

  return sendImmediateNotification(
    message.title,
    message.body,
    'motivational'
  );
}

// Schedule daily motivational message
export async function scheduleDailyMotivation(time: string): Promise<string> {
  const [hours, minutes] = time.split(':').map(Number);
  const message = MOTIVATIONAL_MESSAGES[
    Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)
  ];

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: message.title,
      body: message.body,
      data: { type: 'motivational' },
      sound: true,
    },
    trigger: {
      hour: hours,
      minute: minutes,
      repeats: true,
    },
  });

  const existingIds = await loadScheduledIds();
  await saveScheduledIds([...existingIds, id]);

  return id;
}

// Send challenge notification
export async function sendChallengeNotification(
  challengeName: string,
  message: string
): Promise<string> {
  return sendImmediateNotification(
    `🏆 ${challengeName}`,
    message,
    'challenge'
  );
}

// Send streak notification
export async function sendStreakNotification(streakDays: number): Promise<string> {
  let title = '🔥 Keep Your Streak!';
  let body = `You're on a ${streakDays}-day streak! Don't break it now!`;

  if (streakDays >= 30) {
    title = '🎉 Amazing Streak!';
    body = `${streakDays} days strong! You're unstoppable!`;
  } else if (streakDays >= 7) {
    title = '⭐ Week Warrior!';
    body = `${streakDays} days in a row! Keep the momentum going!`;
  }

  return sendImmediateNotification(title, body, 'streak');
}

// Send achievement notification
export async function sendAchievementNotification(
  achievementName: string,
  description: string
): Promise<string> {
  return sendImmediateNotification(
    `🏅 Achievement Unlocked: ${achievementName}`,
    description,
    'achievement'
  );
}

// Setup all notifications based on preferences
export async function setupNotifications(
  preferences: NotificationPreferences
): Promise<void> {
  // Cancel existing scheduled notifications
  await cancelAllScheduledNotifications();

  // Schedule workout reminders
  if (preferences.workoutReminders && preferences.reminderDays.length > 0) {
    await scheduleWorkoutReminder(
      preferences.reminderTime,
      preferences.reminderDays
    );
  }

  // Schedule daily motivation (at a different time)
  if (preferences.motivationalMessages) {
    const [hours, minutes] = preferences.reminderTime.split(':').map(Number);
    const motivationTime = `${String((hours + 4) % 24).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    await scheduleDailyMotivation(motivationTime);
  }
}

// Get all scheduled notifications
export async function getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
  return Notifications.getAllScheduledNotificationsAsync();
}

// Add notification listeners
export function addNotificationReceivedListener(
  callback: (notification: Notifications.Notification) => void
): Notifications.Subscription {
  return Notifications.addNotificationReceivedListener(callback);
}

export function addNotificationResponseListener(
  callback: (response: Notifications.NotificationResponse) => void
): Notifications.Subscription {
  return Notifications.addNotificationResponseReceivedListener(callback);
}

// Remove notification listener
export function removeNotificationListener(
  subscription: Notifications.Subscription
): void {
  Notifications.removeNotificationSubscription(subscription);
}
