## Overview

**MyFinanceApps** is a mobile application prototype designed to make expense tracking and budget planning as seamless as possible. Built with an intuitive user interface and a modular architecture, this app allows users to monitor their daily and monthly transactions, view financial statistics, and analyze their budget effectively.

## Key Features

- **Comprehensive Transaction Views:** Easily navigate between Daily, Monthly, and Total transaction summaries.
- **Calendar Integration:** Track and review your expenses on specific dates using the Calendar view.
- **Budget Analysis:** Interactive modals (`BudgetAnalysisModal`) to help you evaluate your spending limits and financial goals.
- **Financial Statistics:** Gain insights into your financial habits through dedicated stat screens.
- **Account Management:** Monitor your overall balance and manage multiple financial accounts.
- **Engaging UI/UX:** Features smooth transitions, custom animations (`AnimatedNumber`), and accessible Floating Action Buttons (FAB) for quick inputs.

## Tech Stack & Architecture

- **Framework:** [React Native](https://reactnative.dev/) powered by [Expo](https://expo.dev/)
- **Navigation:** React Navigation (utilizing both Bottom Tabs and Top Tabs)
- **State Management:** React Context API (`FinanceContext.js`)
- **Language:** JavaScript (ES6+)

## Directory Structure

The project follows a clean, component-based architecture:

```text
MyFinanceApps/
├── assets/                  # Images, custom icons, and splash screens
├── src/
│   ├── components/          # Reusable UI elements (FAB, Modals, AnimatedNumber)
│   ├── constants/           # Global configurations (Theme colors, Mock Data)
│   ├── context/             # Global state management (FinanceContext)
│   ├── navigation/          # Routing setups (BottomTabNavigator, TopTabNavigator)
│   └── screens/             # Application screens
│       ├── transactions/    # Daily, Monthly, Calendar, Note, and Total screens
│       ├── AccountsScreen.js
│       ├── MoreScreen.js
│       └── StatsScreen.js
├── App.js                   # Application entry point
└── package.json             # Project dependencies and scripts
