import { useEffect } from 'react';
import { Stack } from "expo-router";
import { StatusBar } from 'expo-status-bar';
import { AppProvider } from './context/AppContext';
import { COLORS } from './constants/theme';
import {
  requestNotificationPermissions,
  loadNotificationPreferences,
  setupNotifications,
  addNotificationReceivedListener,
  addNotificationResponseListener,
  removeNotificationListener,
} from './utils/notifications';

export default function RootLayout() {
  useEffect(() => {
    // Initialize notifications
    const initNotifications = async () => {
      const hasPermission = await requestNotificationPermissions();
      if (hasPermission) {
        const preferences = await loadNotificationPreferences();
        await setupNotifications(preferences);
      }
    };

    initNotifications();

    // Set up notification listeners
    const receivedSubscription = addNotificationReceivedListener((notification) => {
      console.log('Notification received:', notification);
    });

    const responseSubscription = addNotificationResponseListener((response) => {
      console.log('Notification response:', response);
      // Handle notification tap - navigate to relevant screen based on type
      const type = response.notification.request.content.data?.type;
      // You can add navigation logic here based on notification type
    });

    return () => {
      removeNotificationListener(receivedSubscription);
      removeNotificationListener(responseSubscription);
    };
  }, []);

  return (
    <AppProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/signup" />
        <Stack.Screen name="setup/profile" />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="workout/[id]" />
        <Stack.Screen name="workout/create" />
        <Stack.Screen name="community/index" />
        <Stack.Screen name="resources/index" />
        <Stack.Screen name="favorites/index" />
        <Stack.Screen name="support/index" />
        <Stack.Screen name="search/index" />
        <Stack.Screen name="notifications/settings" />
      </Stack>
    </AppProvider>
  );
}
