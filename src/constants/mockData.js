import COLORS from './colors';

export const MOCK_TRANS = [
  { id: '1', dateRange: '11.01 ~ 17.01', income: 780000, expense: 0, active: true },
  { id: '2', dateRange: '04.01 ~ 10.01', income: 0, expense: 0, active: false },
  { id: '3', dateRange: '28.12 ~ 03.01', income: 0, expense: 0, active: false },
];

export const MOCK_ACCOUNTS = [
  { id: '1', type: 'Cash', name: 'Cash', amount: 212600, color: COLORS.primary },
  { id: '2', type: 'Accounts', name: 'Accounts', amount: 1356500, color: COLORS.income },
  { id: '3', type: 'Card', name: 'Card', amount: 0, color: COLORS.textSub },
  { id: '4', type: 'Savings', name: 'Dana darurat', amount: 300000, color: COLORS.income },
];

export const SETTINGS_MENU = [
  { id: '1', title: 'Configuration', icon: 'cog-outline' },
  { id: '2', title: 'Accounts', icon: 'database' },
  { id: '3', title: 'Passcode', icon: 'lock-outline' },
  { id: '4', title: 'CalcBox', icon: 'calculator' },
  { id: '5', title: 'PC Manager', icon: 'monitor' },
  { id: '6', title: 'Backup', icon: 'refresh' },
  { id: '7', title: 'Feedback', icon: 'email-outline' },
  { id: '8', title: 'Help', icon: 'help-circle-outline' },
  { id: '9', title: 'Recommend', icon: 'thumb-up-outline' },
];