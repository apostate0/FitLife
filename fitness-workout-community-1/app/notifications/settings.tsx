import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Switch,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import Button from '../components/Button';
import {
  NotificationPreferences,
  DEFAULT_PREFERENCES,
  loadNotificationPreferences,
  saveNotificationPreferences,
  setupNotifications,
  requestNotificationPermissions,
  cancelAllScheduledNotifications,
  sendMotivationalMessage,
} from '../utils/notifications';

const DAYS_OF_WEEK = [
  { key: 0, label: 'Sun', fullLabel: 'Sunday' },
  { key: 1, label: 'Mon', fullLabel: 'Monday' },
  { key: 2, label: 'Tue', fullLabel: 'Tuesday' },
  { key: 3, label: 'Wed', fullLabel: 'Wednesday' },
  { key: 4, label: 'Thu', fullLabel: 'Thursday' },
  { key: 5, label: 'Fri', fullLabel: 'Friday' },
  { key: 6, label: 'Sat', fullLabel: 'Saturday' },
];

const TIME_OPTIONS = [
  '05:00', '05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30',
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30',
  '21:00', '21:30', '22:00',
];

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const [preferences, setPreferences] = useState<NotificationPreferences>(DEFAULT_PREFERENCES);
  const [hasPermission, setHasPermission] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const granted = await requestNotificationPermissions();
      setHasPermission(granted);
      
      const savedPrefs = await loadNotificationPreferences();
      setPreferences(savedPrefs);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveNotificationPreferences(preferences);
      await setupNotifications(preferences);
      Alert.alert('Success', 'Notification settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save notification settings.');
    } finally {
      setSaving(false);
    }
  };

  const toggleDay = (day: number) => {
    const newDays = preferences.reminderDays.includes(day)
      ? preferences.reminderDays.filter(d => d !== day)
      : [...preferences.reminderDays, day].sort();
    setPreferences({ ...preferences, reminderDays: newDays });
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const testNotification = async () => {
    try {
      await sendMotivationalMessage();
      Alert.alert('Test Sent', 'A test notification has been sent!');
    } catch (error) {
      Alert.alert('Error', 'Failed to send test notification.');
    }
  };

  const resetToDefaults = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all notification settings to defaults?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            setPreferences(DEFAULT_PREFERENCES);
            await saveNotificationPreferences(DEFAULT_PREFERENCES);
            await setupNotifications(DEFAULT_PREFERENCES);
          },
        },
      ]
    );
  };

  const disableAllNotifications = async () => {
    Alert.alert(
      'Disable All',
      'Are you sure you want to disable all notifications?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disable',
          style: 'destructive',
          onPress: async () => {
            const disabledPrefs: NotificationPreferences = {
              ...preferences,
              workoutReminders: false,
              motivationalMessages: false,
              challengeUpdates: false,
              streakReminders: false,
              achievementAlerts: false,
              systemNotifications: false,
            };
            setPreferences(disabledPrefs);
            await saveNotificationPreferences(disabledPrefs);
            await cancelAllScheduledNotifications();
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading settings...</Text>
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
        <Text style={styles.title}>Notifications</Text>
        <TouchableOpacity onPress={handleSave} disabled={saving}>
          <Text style={[styles.saveText, saving && styles.saveTextDisabled]}>
            {saving ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Permission Warning */}
        {!hasPermission && (
          <View style={styles.warningCard}>
            <Ionicons name="warning" size={24} color={COLORS.warning} />
            <View style={styles.warningContent}>
              <Text style={styles.warningTitle}>Notifications Disabled</Text>
              <Text style={styles.warningText}>
                Enable notifications in your device settings to receive workout reminders.
              </Text>
            </View>
          </View>
        )}

        {/* Workout Reminders Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Workout Reminders</Text>
          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <View style={styles.settingIcon}>
                  <Ionicons name="alarm" size={22} color={COLORS.primary} />
                </View>
                <View>
                  <Text style={styles.settingLabel}>Daily Reminders</Text>
                  <Text style={styles.settingDescription}>
                    Get reminded to work out at your preferred time
                  </Text>
                </View>
              </View>
              <Switch
                value={preferences.workoutReminders}
                onValueChange={(value) => 
                  setPreferences({ ...preferences, workoutReminders: value })
                }
                trackColor={{ false: COLORS.backgroundTertiary, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            </View>

            {preferences.workoutReminders && (
              <>
                {/* Time Picker */}
                <View style={styles.divider} />
                <TouchableOpacity 
                  style={styles.timeSelector}
                  onPress={() => setShowTimePicker(!showTimePicker)}
                >
                  <View style={styles.timeSelectorContent}>
                    <Ionicons name="time-outline" size={20} color={COLORS.textSecondary} />
                    <Text style={styles.timeSelectorLabel}>Reminder Time</Text>
                  </View>
                  <View style={styles.timeSelectorValue}>
                    <Text style={styles.timeText}>{formatTime(preferences.reminderTime)}</Text>
                    <Ionicons 
                      name={showTimePicker ? 'chevron-up' : 'chevron-down'} 
                      size={20} 
                      color={COLORS.textSecondary} 
                    />
                  </View>
                </TouchableOpacity>

                {showTimePicker && (
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    style={styles.timePickerScroll}
                    contentContainerStyle={styles.timePickerContent}
                  >
                    {TIME_OPTIONS.map((time) => (
                      <TouchableOpacity
                        key={time}
                        style={[
                          styles.timeOption,
                          preferences.reminderTime === time && styles.timeOptionSelected,
                        ]}
                        onPress={() => {
                          setPreferences({ ...preferences, reminderTime: time });
                          setShowTimePicker(false);
                        }}
                      >
                        <Text style={[
                          styles.timeOptionText,
                          preferences.reminderTime === time && styles.timeOptionTextSelected,
                        ]}>
                          {formatTime(time)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}

                {/* Days Selector */}
                <View style={styles.divider} />
                <View style={styles.daysSection}>
                  <Text style={styles.daysLabel}>Reminder Days</Text>
                  <View style={styles.daysContainer}>
                    {DAYS_OF_WEEK.map((day) => (
                      <TouchableOpacity
                        key={day.key}
                        style={[
                          styles.dayButton,
                          preferences.reminderDays.includes(day.key) && styles.dayButtonSelected,
                        ]}
                        onPress={() => toggleDay(day.key)}
                      >
                        <Text style={[
                          styles.dayButtonText,
                          preferences.reminderDays.includes(day.key) && styles.dayButtonTextSelected,
                        ]}>
                          {day.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </>
            )}
          </View>
        </View>

        {/* Notification Types Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notification Types</Text>
          <View style={styles.card}>
            {/* Motivational Messages */}
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <View style={[styles.settingIcon, { backgroundColor: 'rgba(255, 101, 132, 0.2)' }]}>
                  <Ionicons name="heart" size={22} color={COLORS.accent} />
                </View>
                <View>
                  <Text style={styles.settingLabel}>Motivational Messages</Text>
                  <Text style={styles.settingDescription}>
                    Daily inspiration to keep you going
                  </Text>
                </View>
              </View>
              <Switch
                value={preferences.motivationalMessages}
                onValueChange={(value) => 
                  setPreferences({ ...preferences, motivationalMessages: value })
                }
                trackColor={{ false: COLORS.backgroundTertiary, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            </View>

            <View style={styles.divider} />

            {/* Challenge Updates */}
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <View style={[styles.settingIcon, { backgroundColor: 'rgba(255, 193, 7, 0.2)' }]}>
                  <Ionicons name="trophy" size={22} color={COLORS.warning} />
                </View>
                <View>
                  <Text style={styles.settingLabel}>Challenge Updates</Text>
                  <Text style={styles.settingDescription}>
                    New challenges and competition updates
                  </Text>
                </View>
              </View>
              <Switch
                value={preferences.challengeUpdates}
                onValueChange={(value) => 
                  setPreferences({ ...preferences, challengeUpdates: value })
                }
                trackColor={{ false: COLORS.backgroundTertiary, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            </View>

            <View style={styles.divider} />

            {/* Streak Reminders */}
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <View style={[styles.settingIcon, { backgroundColor: 'rgba(255, 152, 0, 0.2)' }]}>
                  <Ionicons name="flame" size={22} color="#FF9800" />
                </View>
                <View>
                  <Text style={styles.settingLabel}>Streak Reminders</Text>
                  <Text style={styles.settingDescription}>
                    Don't break your workout streak
                  </Text>
                </View>
              </View>
              <Switch
                value={preferences.streakReminders}
                onValueChange={(value) => 
                  setPreferences({ ...preferences, streakReminders: value })
                }
                trackColor={{ false: COLORS.backgroundTertiary, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            </View>

            <View style={styles.divider} />

            {/* Achievement Alerts */}
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <View style={[styles.settingIcon, { backgroundColor: 'rgba(76, 175, 80, 0.2)' }]}>
                  <Ionicons name="medal" size={22} color={COLORS.success} />
                </View>
                <View>
                  <Text style={styles.settingLabel}>Achievement Alerts</Text>
                  <Text style={styles.settingDescription}>
                    Celebrate your milestones
                  </Text>
                </View>
              </View>
              <Switch
                value={preferences.achievementAlerts}
                onValueChange={(value) => 
                  setPreferences({ ...preferences, achievementAlerts: value })
                }
                trackColor={{ false: COLORS.backgroundTertiary, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            </View>

            <View style={styles.divider} />

            {/* System Notifications */}
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <View style={[styles.settingIcon, { backgroundColor: 'rgba(108, 99, 255, 0.2)' }]}>
                  <Ionicons name="notifications" size={22} color={COLORS.primary} />
                </View>
                <View>
                  <Text style={styles.settingLabel}>System Notifications</Text>
                  <Text style={styles.settingDescription}>
                    App updates and announcements
                  </Text>
                </View>
              </View>
              <Switch
                value={preferences.systemNotifications}
                onValueChange={(value) => 
                  setPreferences({ ...preferences, systemNotifications: value })
                }
                trackColor={{ false: COLORS.backgroundTertiary, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            </View>
          </View>
        </View>

        {/* Actions Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.actionRow} onPress={testNotification}>
              <View style={styles.actionInfo}>
                <Ionicons name="paper-plane-outline" size={22} color={COLORS.primary} />
                <Text style={styles.actionLabel}>Send Test Notification</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.actionRow} onPress={resetToDefaults}>
              <View style={styles.actionInfo}>
                <Ionicons name="refresh-outline" size={22} color={COLORS.textSecondary} />
                <Text style={styles.actionLabel}>Reset to Defaults</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.actionRow} onPress={disableAllNotifications}>
              <View style={styles.actionInfo}>
                <Ionicons name="notifications-off-outline" size={22} color={COLORS.error} />
                <Text style={[styles.actionLabel, { color: COLORS.error }]}>
                  Disable All Notifications
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Info */}
        <View style={styles.infoSection}>
          <Ionicons name="information-circle-outline" size={18} color={COLORS.textMuted} />
          <Text style={styles.infoText}>
            Notification times may vary slightly based on your device's power saving settings.
          </Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <Button
          title="Save Settings"
          onPress={handleSave}
          loading={saving}
          size="large"
          style={styles.saveButton}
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
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.white,
  },
  saveText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.primary,
  },
  saveTextDisabled: {
    opacity: 0.5,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
  },
  warningCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 193, 7, 0.15)',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.3)',
  },
  warningContent: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  warningTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.warning,
    marginBottom: 2,
  },
  warningText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },
  card: {
    backgroundColor: COLORS.cardDark,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
  },
  settingInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(108, 99, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  settingLabel: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.white,
  },
  settingDescription: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.md,
  },
  timeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
  },
  timeSelectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeSelectorLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginLeft: SPACING.sm,
  },
  timeSelectorValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.primary,
    marginRight: SPACING.xs,
  },
  timePickerScroll: {
    maxHeight: 50,
  },
  timePickerContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
  },
  timeOption: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.backgroundTertiary,
    marginRight: SPACING.sm,
  },
  timeOptionSelected: {
    backgroundColor: COLORS.primary,
  },
  timeOptionText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  timeOptionTextSelected: {
    color: COLORS.white,
    fontWeight: '600',
  },
  daysSection: {
    padding: SPACING.md,
  },
  daysLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  daysContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.backgroundTertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayButtonSelected: {
    backgroundColor: COLORS.primary,
  },
  dayButtonText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  dayButtonTextSelected: {
    color: COLORS.white,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
  },
  actionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textPrimary,
    marginLeft: SPACING.md,
  },
  infoSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: SPACING.sm,
  },
  infoText: {
    flex: 1,
    fontSize: FONTS.sizes.xs,
    color: COLORS.textMuted,
    marginLeft: SPACING.sm,
    lineHeight: 16,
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
});
