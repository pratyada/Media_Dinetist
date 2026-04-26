export const COUNTRY_CODES = [
  {
    name: '+91',
    value: '91',
  },
  {
    name: '+1',
    value: '1',
  },
];

export const BANK_ACCOUNT_TYPES = [
  {
    name: 'Savings Account',
    value: 'savings',
  },
  {
    name: 'Current Account',
    value: 'current',
  },
];

export const USER_ROLES = [
  {
    name: 'Admin',
    value: 'admin',
  },
  {
    name: 'User',
    value: 'user',
  },
];

export const EXPENSE_TYPES = [
  {
    name: 'Payroll (salaries, wages, benefits)',
    _id: 'Payroll (salaries, wages, benefits)',
  },
  {
    name: 'Utilities (electricity, water, gas)',
    _id: 'Utilities (electricity, water, gas)',
  },
  { name: 'Rent / Commission payments', _id: 'Rent / Commission payments' },
  { name: 'Maintenance and repairs', _id: 'Maintenance and repairs' },
  { name: 'Marketing and advertising', _id: 'Marketing and advertising' },
  { name: 'Event ', _id: 'Event ' },
  {
    name: 'Supplies (linens, toiletries, cleaning supplies)',
    _id: 'Supplies (linens, toiletries, cleaning supplies)',
  },
  { name: 'Groceries (F&B) costs', _id: 'Groceries (F&B) costs' },
  {
    name: 'Administrative expenses (office supplies, software, accounting services)',
    _id: 'Administrative expenses (office supplies, software, accounting services)',
  },
  { name: 'Tax', _id: 'Tax' },
  { name: 'Others', _id: 'Others' },
];

export const EXPENSE_PAYMENT_STATUS = [
  {
    name: 'Paid',
    _id: 'paid',
  },
  {
    name: 'Pending',
    _id: 'pending',
  },
];

export const BOOKING_STATUS = [
  {
    name: 'Blocked',
    _id: 'blocked',
  },
  {
    name: 'Pending',
    _id: 'pending',
  },
  {
    name: 'Confirmed',
    _id: 'confirmed',
  },
];

export const DROPDOWN_TYPES = {
  BOOKING_SOURCE: 'booking',
  PAYMENT_METHOD: 'payment-method',
  CUSTOMER_CATEGORY: 'customer-category',
  REVENUE_TYPE: 'revenue',
  EXPENSE_PAID_TO: 'paid-to',
  EXPENSE_PAYMENT_METHOD: 'expense-payment-method',
  EXPENSE_CATEGORY: 'expense-category',
  EXPENSE_SUB_CATEGORY: 'expense-sub-category',
};

export const BOOKING_SOURCE = [
  {
    name: 'Paytm',
    _id: 'paytm',
  },
];

export const MEAL_PLAN = {
  AP: 'ap',
  MAP: 'map',
  CP: 'cp',
  EP: 'ep',
  EVENT: 'event',
};

export const BOOKING_PLAN = [
  {
    name: 'AP (room, 3 meals)',
    _id: MEAL_PLAN.AP,
  },
  {
    name: 'MAP (room, 2 meals)',
    _id: MEAL_PLAN.MAP,
  },
  {
    name: 'CP (room, breakfast)',
    _id: MEAL_PLAN.CP,
  },
  {
    name: 'EP (room only)',
    _id: MEAL_PLAN.EP,
  },
  {
    name: 'Event',
    _id: MEAL_PLAN.EVENT,
  },
];

export const TAX_SLABS = [
  {
    name: '0%',
    _id: 0,
  },
  {
    name: '5%',
    _id: 0.05,
  },
  {
    name: '12%',
    _id: 0.12,
  },
  {
    name: '18%',
    _id: 0.18,
  },
  {
    name: '28%',
    _id: 0.28,
  },
];

export const DATE_FORMAT = 'DD/MM/YYYY';
