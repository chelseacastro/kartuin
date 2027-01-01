// The spending types people pick from. Each card file says what every type earns on that card.

export const SPENDING = {
  groceries: 'Groceries',
  dining: 'Eating out',
  online: 'Online marketplaces',
  fashion: 'Clothes and beauty',
  subscriptions: 'Subscriptions',
  fuel: 'Fuel',
  transport: 'Transport',
  flights: 'Flights',
  bills: 'Electricity, water, phone',
  nearby: 'In Singapore, Malaysia, Thailand, Vietnam',
  overseas: 'In other countries',
  other: 'Everything else',
} as const;

export type Category = keyof typeof SPENDING;
export type Spending = Partial<Record<Category, number>>;

export const CATEGORIES = Object.keys(SPENDING) as Category[];
