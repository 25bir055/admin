import { repository } from './store.js';

export const Expense = repository('expenses', {
  category: 'General',
  amount: 0,
  description: '',
  date: new Date().toISOString()
});
