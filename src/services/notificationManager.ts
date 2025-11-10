import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

class NotificationManager {
  async requestPermissions(): Promise<boolean> {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Failed to get push notification permissions');
        return false;
      }

      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
      }

      return true;
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      return false;
    }
  }

  async scheduleExpenseReminder(hour: number, minute: number): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      const trigger = {
        hour,
        minute,
        repeats: true,
      };

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Track Your Expenses',
          body: 'Don\'t forget to log your expenses for today!',
          data: { type: 'expense_reminder' },
        },
        trigger,
      });

      return id;
    } catch (error) {
      console.error('Error scheduling expense reminder:', error);
      return null;
    }
  }

  async scheduleBudgetAlert(categoryName: string, percentage: number): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Budget Alert',
          body: `You've spent ${percentage}% of your ${categoryName} budget this month.`,
          data: { type: 'budget_alert', categoryName },
        },
        trigger: null, // Show immediately
      });

      return id;
    } catch (error) {
      console.error('Error scheduling budget alert:', error);
      return null;
    }
  }

  async scheduleMonthlyReport(): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      // Schedule for the first day of each month at 9 AM
      const trigger = {
        day: 1,
        hour: 9,
        minute: 0,
        repeats: true,
      };

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Monthly Report Available',
          body: 'Your monthly expense report is ready to view!',
          data: { type: 'monthly_report' },
        },
        trigger,
      });

      return id;
    } catch (error) {
      console.error('Error scheduling monthly report:', error);
      return null;
    }
  }

  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  }

  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error canceling all notifications:', error);
    }
  }

  async getScheduledNotifications() {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error getting scheduled notifications:', error);
      return [];
    }
  }
}

export default new NotificationManager();
