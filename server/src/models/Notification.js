import { repository } from './store.js';

export const Notification = repository('notifications', {
  title: '',
  message: '',
  type: 'info', // info | order | inventory | payment | review | return
  isRead: false,
  link: '',
  createdAt: new Date().toISOString()
});
