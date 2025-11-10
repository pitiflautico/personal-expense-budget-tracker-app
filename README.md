# Personal Expense & Budget Tracker

A fully functional, offline-first expense and budget tracking application built with React Native, Expo, and TypeScript. Track your expenses, manage budgets, visualize spending patterns, and export reports - all without an internet connection.

## Features

### Core Functionality
- **100% Offline Operation** - All data stored locally using AsyncStorage
- **Expense & Income Tracking** - Record transactions with categories, amounts, dates, and notes
- **Budget Management** - Set monthly budgets for different categories
- **Visual Reports** - Interactive charts showing spending patterns by category
- **CSV Export** - Export transaction data for external analysis
- **Backup & Restore** - Export and import all data as JSON

### User Experience
- **Dark/Light Theme** - Automatic theme switching based on system preference, or manual selection
- **Multi-Currency Support** - Choose from 10+ major currencies (USD, EUR, GBP, JPY, etc.)
- **Local Notifications** - Daily reminders to track expenses and monthly budget alerts
- **Intuitive UI** - Clean, accessible design with emoji icons and color-coded categories

### Monetization
- **Banner Ads** - Displayed on Dashboard and Reports screens
- **Interstitial Ads** - Shown when generating reports or exporting data
- **Rewarded Ads** - Watch ads to unlock premium features (coming soon)

## Tech Stack

- **Framework**: Expo 54
- **React Native**: 0.81.5
- **TypeScript**: ~5.9.2
- **Navigation**: React Navigation 7.x
- **Charts**: react-native-chart-kit
- **Ads**: react-native-google-mobile-ads v16
- **Storage**: AsyncStorage
- **Notifications**: expo-notifications

## Project Structure

```
personal-expense-budget-tracker-app/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── CategoryList.tsx
│   │   ├── ChartView.tsx
│   │   ├── SummaryCard.tsx
│   │   └── TransactionForm.tsx
│   ├── contexts/            # React contexts
│   │   └── ThemeContext.tsx
│   ├── navigation/          # Navigation configuration
│   │   └── AppNavigator.tsx
│   ├── screens/             # Screen components
│   │   ├── AddTransactionScreen.tsx
│   │   ├── CategoriesScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── ReportsScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── services/            # Business logic and data management
│   │   ├── adsManager.ts
│   │   ├── categoryManager.ts
│   │   ├── notificationManager.ts
│   │   ├── reportGenerator.ts
│   │   ├── storage.ts
│   │   └── transactionManager.ts
│   └── types/               # TypeScript type definitions
│       └── index.ts
├── assets/                  # App icons and images
├── App.tsx                  # Main app component
├── app.json                 # Expo configuration
├── package.json             # Dependencies
└── tsconfig.json            # TypeScript configuration
```

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Emulator

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd personal-expense-budget-tracker-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Google AdMob (Production)**

   Before publishing, replace the test Ad Unit IDs in `src/services/adsManager.ts`:
   ```typescript
   const AD_UNIT_IDS = {
     BANNER: 'ca-app-pub-YOUR_ADMOB_ID/YOUR_BANNER_ID',
     INTERSTITIAL: 'ca-app-pub-YOUR_ADMOB_ID/YOUR_INTERSTITIAL_ID',
     REWARDED: 'ca-app-pub-YOUR_ADMOB_ID/YOUR_REWARDED_ID',
   };
   ```

   Also update `app.json`:
   ```json
   {
     "plugins": [
       [
         "react-native-google-mobile-ads",
         {
           "androidAppId": "ca-app-pub-YOUR_ADMOB_ID~YOUR_ANDROID_APP_ID",
           "iosAppId": "ca-app-pub-YOUR_ADMOB_ID~YOUR_IOS_APP_ID"
         }
       ]
     ]
   }
   ```

4. **Start the development server**
   ```bash
   npm start
   # or
   expo start
   ```

5. **Run on device/simulator**
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Scan QR code with Expo Go app for physical device

## Usage Guide

### Dashboard
- View monthly summary of income, expenses, and balance
- See spending breakdown by category in pie chart
- Quick access to add transactions, view reports, and manage categories

### Adding Transactions
1. Navigate to "Add" tab
2. Select transaction type (Income/Expense)
3. Enter amount
4. Choose category
5. Add optional note
6. Save transaction

### Managing Categories
1. From Dashboard, tap "Manage Categories"
2. Tap any category to edit
3. Tap "+" to add new category
4. Customize name, icon, color, and monthly budget
5. Delete unwanted categories

### Viewing Reports
1. Navigate to "Reports" tab
2. Select time period (Week/Month/Year)
3. View summary statistics and charts
4. Export to CSV for detailed analysis

### Settings
- **Currency**: Change default currency for transactions
- **Theme**: Choose Light, Dark, or Auto (system)
- **Notifications**: Enable daily expense reminders
- **Export Backup**: Save all data as JSON file
- **Clear Data**: Reset app (caution: irreversible)

## Building for Production

### iOS
```bash
expo build:ios
```

### Android
```bash
expo build:android
```

### EAS Build (Recommended)
```bash
# Install EAS CLI
npm install -g eas-cli

# Configure project
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

## Data Structure

### Transaction
```typescript
{
  id: string;
  type: 'income' | 'expense';
  amount: number;
  currency: string;
  categoryId: string;
  date: string; // ISO format
  note?: string;
  createdAt: string;
}
```

### Category
```typescript
{
  id: string;
  name: string;
  color: string;
  icon: string;
  type: 'income' | 'expense';
  monthlyBudget?: number;
}
```

## Troubleshooting

### Common Issues

**App won't start after npm install**
- Clear cache: `expo start -c`
- Reinstall dependencies: `rm -rf node_modules && npm install`

**Ads not showing**
- In development, test ads are used automatically
- Ensure you've configured AdMob IDs for production
- Check internet connection (required for ads)

**Charts not rendering**
- Ensure react-native-svg is properly installed
- Try: `expo install react-native-svg`

**Notifications not working**
- Check device notification permissions
- iOS: Notifications don't work in Expo Go, need dev build
- Android: Ensure notification channel is created

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or feature requests, please open an issue on GitHub.

## Roadmap

- [ ] Recurring transactions
- [ ] Multiple accounts/wallets
- [ ] Budget alerts when limits exceeded
- [ ] More chart types (line, area)
- [ ] Cloud backup integration
- [ ] Bill reminders
- [ ] Receipt photo attachments
- [ ] Multi-language support
- [ ] Premium features via rewarded ads

## Credits

Built with ❤️ using Expo and React Native.

Icons: Native emoji
Charts: react-native-chart-kit
Ads: Google AdMob
