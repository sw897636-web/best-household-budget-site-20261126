// Home Ledger data: the Rivera household, November 2026.
//
// Every figure the site shows is computed from the arrays below, never
// typed twice. Category actuals, month totals, the leftover and the
// savings rate are all derived in app.js from TRANSACTIONS, so the
// Overview, Budget and Reports pages can never drift apart.
//
// This is demo data for a fictional household.

const RIVERA = {
  household: 'The Rivera household',
  members: 'Maya Rivera, Jordan Rivera and Leo, age 7',
  monthLabel: 'November 2026',
  // Take-home pay for November 2026: Maya's salary plus Jordan's
  // part-time and freelance work.
  income: [
    { source: "Maya's salary", amount: 4200 },
    { source: "Jordan's part-time and freelance", amount: 2650 },
  ],
};

// Monthly budget per category, in dollars. These are the plan; the
// actuals come from TRANSACTIONS.
const CATEGORIES = [
  { key: 'housing', label: 'Housing', budget: 1850 },
  { key: 'groceries', label: 'Groceries', budget: 720 },
  { key: 'dining', label: 'Dining out', budget: 240 },
  { key: 'transport', label: 'Transport', budget: 410 },
  { key: 'utilities', label: 'Utilities', budget: 265 },
  { key: 'childcare', label: 'Childcare', budget: 600 },
  { key: 'subscriptions', label: 'Subscriptions', budget: 86 },
  { key: 'health', label: 'Health', budget: 220 },
  { key: 'entertainment', label: 'Entertainment', budget: 150 },
  { key: 'clothing', label: 'Clothing', budget: 120 },
  { key: 'savings', label: 'Savings', budget: 900 },
  { key: 'misc', label: 'Miscellaneous', budget: 180 },
];

// Every outflow in November 2026, newest last. Amounts are dollars.
const TRANSACTIONS = [
  { date: '2026-11-01', merchant: 'Maplewood Apartments — rent', category: 'housing', amount: 1850.00 },
  { date: '2026-11-01', merchant: 'Auto-transfer to savings', category: 'savings', amount: 450.00 },
  { date: '2026-11-02', merchant: 'Sunny Side Café', category: 'dining', amount: 24.50 },
  { date: '2026-11-03', merchant: 'FreshMart', category: 'groceries', amount: 128.40 },
  { date: '2026-11-03', merchant: 'Little Oaks Daycare', category: 'childcare', amount: 300.00 },
  { date: '2026-11-04', merchant: 'Shell — gas', category: 'transport', amount: 48.20 },
  { date: '2026-11-05', merchant: 'CVS Pharmacy', category: 'health', amount: 42.30 },
  { date: '2026-11-06', merchant: 'Riverside Cinema — movie night', category: 'entertainment', amount: 34.00 },
  { date: '2026-11-07', merchant: 'Noodle House', category: 'dining', amount: 48.75 },
  { date: '2026-11-07', merchant: 'Handy Hardware', category: 'misc', amount: 38.60 },
  { date: '2026-11-08', merchant: 'GreenGrocer', category: 'groceries', amount: 96.15 },
  { date: '2026-11-08', merchant: 'Bright Threads — kids’ clothes', category: 'clothing', amount: 46.75 },
  { date: '2026-11-08', merchant: 'Uber', category: 'transport', amount: 23.40 },
  { date: '2026-11-09', merchant: 'StreamFlix', category: 'subscriptions', amount: 15.99 },
  { date: '2026-11-09', merchant: 'TuneWave', category: 'subscriptions', amount: 12.99 },
  { date: '2026-11-09', merchant: 'CloudDrive', category: 'subscriptions', amount: 9.99 },
  { date: '2026-11-09', merchant: 'Daily Post', category: 'subscriptions', amount: 7.99 },
  { date: '2026-11-09', merchant: 'MealBox app', category: 'subscriptions', amount: 39.04 },
  { date: '2026-11-10', merchant: 'Bright Smile Dental — checkup', category: 'health', amount: 85.00 },
  { date: '2026-11-11', merchant: 'Shell — gas', category: 'transport', amount: 52.75 },
  { date: '2026-11-12', merchant: 'Tony’s Pizzeria — pizza night', category: 'dining', amount: 52.90 },
  { date: '2026-11-12', merchant: 'City Power — electric', category: 'utilities', amount: 118.00 },
  { date: '2026-11-13', merchant: 'Costco', category: 'groceries', amount: 168.90 },
  { date: '2026-11-13', merchant: 'The Board Game Shop', category: 'entertainment', amount: 28.50 },
  { date: '2026-11-14', merchant: 'The Gift Nook', category: 'misc', amount: 52.00 },
  { date: '2026-11-15', merchant: 'Auto-transfer to savings', category: 'savings', amount: 450.00 },
  { date: '2026-11-15', merchant: 'NorthNet — internet', category: 'utilities', amount: 65.00 },
  { date: '2026-11-16', merchant: 'CVS Pharmacy', category: 'health', amount: 28.45 },
  { date: '2026-11-17', merchant: 'Little Oaks Daycare', category: 'childcare', amount: 300.00 },
  { date: '2026-11-18', merchant: 'FreshMart', category: 'groceries', amount: 142.75 },
  { date: '2026-11-18', merchant: 'Shell — gas', category: 'transport', amount: 46.90 },
  { date: '2026-11-18', merchant: 'City Water', category: 'utilities', amount: 68.00 },
  { date: '2026-11-19', merchant: 'Thai Orchid', category: 'dining', amount: 66.40 },
  { date: '2026-11-19', merchant: 'Bright Threads — winter jacket', category: 'clothing', amount: 51.25 },
  { date: '2026-11-20', merchant: 'Riverside Cinema — movie night', category: 'entertainment', amount: 29.00 },
  { date: '2026-11-21', merchant: 'Metro — monthly transit pass', category: 'transport', amount: 78.00 },
  { date: '2026-11-21', merchant: 'Vision Center — eye exam', category: 'health', amount: 39.25 },
  { date: '2026-11-22', merchant: 'Paws & Claws — pet food', category: 'misc', amount: 41.25 },
  { date: '2026-11-23', merchant: 'GreenGrocer', category: 'groceries', amount: 147.80 },
  { date: '2026-11-24', merchant: 'Fairway Fun — mini golf', category: 'entertainment', amount: 40.50 },
  { date: '2026-11-25', merchant: 'Burger Barn', category: 'dining', amount: 75.65 },
  { date: '2026-11-25', merchant: 'Paper & Pens — stationery', category: 'misc', amount: 32.15 },
  { date: '2026-11-26', merchant: 'AutoCare — oil change', category: 'transport', amount: 142.75 },
];

// Recurring bills for November. "paid" is the state as of Nov 26; the
// Bills page lets the household mark each one paid as it goes out.
const BILLS = [
  { name: 'Rent — Maplewood Apartments', amount: 1850.00, dueDay: 1, paid: true },
  { name: 'Gym — Riverside Fitness', amount: 32.00, dueDay: 5, paid: true },
  { name: 'Streaming bundle — StreamFlix + TuneWave', amount: 28.98, dueDay: 9, paid: true },
  { name: 'Electric — City Power', amount: 118.00, dueDay: 12, paid: false },
  { name: 'Internet — NorthNet', amount: 65.00, dueDay: 15, paid: false },
  { name: 'Water — City Water', amount: 68.00, dueDay: 18, paid: false },
  { name: 'Phone — NorthNet Mobile', amount: 84.00, dueDay: 20, paid: false },
  { name: 'Car insurance — SafeDrive', amount: 137.00, dueDay: 25, paid: false },
];

// The five subscriptions, which together make the Subscriptions
// category: 15.99 + 12.99 + 9.99 + 7.99 + 39.04 = 86.00.
const SUBSCRIPTIONS = [
  { name: 'StreamFlix', detail: 'Movies and shows', amount: 15.99, renews: '9th' },
  { name: 'TuneWave', detail: 'Music', amount: 12.99, renews: '9th' },
  { name: 'CloudDrive', detail: '200 GB photo backup', amount: 9.99, renews: '9th' },
  { name: 'Daily Post', detail: 'News', amount: 7.99, renews: '9th' },
  { name: 'MealBox', detail: 'Meal planning app', amount: 39.04, renews: '9th' },
];

// Savings goals. "saved" moves when the household contributes.
const GOALS = [
  { name: 'Emergency fund', target: 12000, saved: 8400, note: 'Six months of essentials, kept in a high-yield savings account.' },
  { name: 'Family vacation', target: 2400, saved: 1150, note: 'A week at the coast next summer — Leo has already picked the hotel.' },
  { name: 'New car down payment', target: 6000, saved: 2300, note: 'Replacing the 2014 sedan before next winter.' },
];

// Six months of income, spending and money left over. June to October
// are the household's closed months; November is computed from
// TRANSACTIONS at run time, so the chart always matches the Overview.
const TREND_PAST = [
  { month: 'Jun', income: 6400, spending: 5980, saved: 420 },
  { month: 'Jul', income: 6550, spending: 5740, saved: 810 },
  { month: 'Aug', income: 6700, spending: 5890, saved: 810 },
  { month: 'Sep', income: 6680, spending: 5610, saved: 1070 },
  { month: 'Oct', income: 6820, spending: 5710, saved: 1110 },
];

// How November joins the trend: app.js appends one row built from this
// month's own numbers — income from RIVERA.income, spending as the sum
// of TRANSACTIONS, saved as income minus spending. The chart and the
// Overview page therefore always agree on November, even after a
// transaction is added on the Transactions page.
