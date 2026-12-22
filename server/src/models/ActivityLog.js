import { repository } from './store.js';

export const ActivityLog = repository('activity_logs', {
  userName: '',
  userEmail: '',
  action: '',
  target: '',
  ip: '',
  createdAt: new Date().toISOString()
});
