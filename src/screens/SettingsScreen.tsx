import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import storage from '../services/storage';
import reportGenerator from '../services/reportGenerator';
import notificationManager from '../services/notificationManager';
import { AppSettings } from '../types';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY', 'INR', 'MXN'];

const SettingsScreen = () => {
  const { theme, themeMode, setThemeMode } = useTheme();
  const [settings, setSettings] = useState<AppSettings>({
    defaultCurrency: 'USD',
    theme: 'auto',
    notificationsEnabled: false,
    language: 'en',
  });
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const savedSettings = await storage.getSettings() as AppSettings | null;
    if (savedSettings) {
      setSettings(savedSettings);
    }
  };

  const updateSettings = async (updates: Partial<AppSettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    await storage.setSettings(newSettings);
  };

  const handleCurrencyChange = (currency: string) => {
    updateSettings({ defaultCurrency: currency });
    setShowCurrencyModal(false);
  };

  const handleThemeChange = (theme: 'light' | 'dark' | 'auto') => {
    setThemeMode(theme);
    updateSettings({ theme });
    setShowThemeModal(false);
  };

  const handleNotificationsToggle = async (value: boolean) => {
    if (value) {
      const hasPermission = await notificationManager.requestPermissions();
      if (hasPermission) {
        updateSettings({ notificationsEnabled: true });
        await notificationManager.scheduleExpenseReminder(20, 0); // 8 PM reminder
      } else {
        Alert.alert(
          'Permission Required',
          'Please enable notifications in your device settings to use this feature.'
        );
      }
    } else {
      updateSettings({ notificationsEnabled: false });
      await notificationManager.cancelAllNotifications();
    }
  };

  const handleExportBackup = async () => {
    try {
      const success = await reportGenerator.shareBackup();
      if (success) {
        Alert.alert('Success', 'Backup exported successfully!');
      } else {
        Alert.alert('Error', 'Failed to export backup');
      }
    } catch (error) {
      console.error('Error exporting backup:', error);
      Alert.alert('Error', 'Failed to export backup');
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to delete all transactions and categories? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: async () => {
            await storage.clear();
            Alert.alert('Success', 'All data has been cleared');
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Settings</Text>
        </View>

        {/* General Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>GENERAL</Text>

          <TouchableOpacity
            style={[styles.settingRow, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => setShowCurrencyModal(true)}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>💰</Text>
              <View style={styles.settingContent}>
                <Text style={[styles.settingLabel, { color: theme.text }]}>Currency</Text>
                <Text style={[styles.settingValue, { color: theme.textSecondary }]}>
                  {settings.defaultCurrency}
                </Text>
              </View>
            </View>
            <Text style={[styles.arrow, { color: theme.textSecondary }]}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.settingRow, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={() => setShowThemeModal(true)}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🎨</Text>
              <View style={styles.settingContent}>
                <Text style={[styles.settingLabel, { color: theme.text }]}>Theme</Text>
                <Text style={[styles.settingValue, { color: theme.textSecondary }]}>
                  {themeMode.charAt(0).toUpperCase() + themeMode.slice(1)}
                </Text>
              </View>
            </View>
            <Text style={[styles.arrow, { color: theme.textSecondary }]}>›</Text>
          </TouchableOpacity>

          <View style={[styles.settingRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🔔</Text>
              <View style={styles.settingContent}>
                <Text style={[styles.settingLabel, { color: theme.text }]}>Notifications</Text>
                <Text style={[styles.settingValue, { color: theme.textSecondary }]}>
                  Daily expense reminders
                </Text>
              </View>
            </View>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={handleNotificationsToggle}
              trackColor={{ false: theme.border, true: theme.primary }}
            />
          </View>
        </View>

        {/* Data Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>DATA</Text>

          <TouchableOpacity
            style={[styles.settingRow, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={handleExportBackup}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>📤</Text>
              <View style={styles.settingContent}>
                <Text style={[styles.settingLabel, { color: theme.text }]}>Export Backup</Text>
                <Text style={[styles.settingValue, { color: theme.textSecondary }]}>
                  Save all data to JSON file
                </Text>
              </View>
            </View>
            <Text style={[styles.arrow, { color: theme.textSecondary }]}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.settingRow, { backgroundColor: theme.card, borderColor: theme.border }]}
            onPress={handleClearData}
          >
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>🗑️</Text>
              <View style={styles.settingContent}>
                <Text style={[styles.settingLabel, { color: theme.error }]}>Clear All Data</Text>
                <Text style={[styles.settingValue, { color: theme.textSecondary }]}>
                  Delete all transactions and categories
                </Text>
              </View>
            </View>
            <Text style={[styles.arrow, { color: theme.textSecondary }]}>›</Text>
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>ABOUT</Text>

          <View style={[styles.settingRow, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <View style={styles.settingLeft}>
              <Text style={styles.settingIcon}>ℹ️</Text>
              <View style={styles.settingContent}>
                <Text style={[styles.settingLabel, { color: theme.text }]}>Version</Text>
                <Text style={[styles.settingValue, { color: theme.textSecondary }]}>1.0.0</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Currency Modal */}
      <Modal visible={showCurrencyModal} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Select Currency</Text>
              <TouchableOpacity onPress={() => setShowCurrencyModal(false)}>
                <Text style={[styles.closeButton, { color: theme.primary }]}>Close</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              {CURRENCIES.map((currency) => (
                <TouchableOpacity
                  key={currency}
                  style={[
                    styles.modalOption,
                    {
                      backgroundColor: settings.defaultCurrency === currency ? theme.primary + '20' : 'transparent',
                    },
                  ]}
                  onPress={() => handleCurrencyChange(currency)}
                >
                  <Text style={[styles.modalOptionText, { color: theme.text }]}>{currency}</Text>
                  {settings.defaultCurrency === currency && (
                    <Text style={[styles.checkmark, { color: theme.primary }]}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Theme Modal */}
      <Modal visible={showThemeModal} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={[styles.modalContent, { backgroundColor: theme.background }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Select Theme</Text>
              <TouchableOpacity onPress={() => setShowThemeModal(false)}>
                <Text style={[styles.closeButton, { color: theme.primary }]}>Close</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              {['light', 'dark', 'auto'].map((themeOption) => (
                <TouchableOpacity
                  key={themeOption}
                  style={[
                    styles.modalOption,
                    {
                      backgroundColor: themeMode === themeOption ? theme.primary + '20' : 'transparent',
                    },
                  ]}
                  onPress={() => handleThemeChange(themeOption as any)}
                >
                  <Text style={[styles.modalOptionText, { color: theme.text }]}>
                    {themeOption.charAt(0).toUpperCase() + themeOption.slice(1)}
                  </Text>
                  {themeMode === themeOption && (
                    <Text style={[styles.checkmark, { color: theme.primary }]}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingValue: {
    fontSize: 14,
  },
  arrow: {
    fontSize: 24,
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    height: '50%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  modalOptionText: {
    fontSize: 16,
  },
  checkmark: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default SettingsScreen;
