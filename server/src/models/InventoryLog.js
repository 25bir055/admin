import { repository } from './store.js';

export const InventoryLog = repository('inventory_logs', {
  type: 'restock', // restock | damaged | sold | adjusted
  qty: 0,
  reason: '',
  date: new Date().toISOString()
});
