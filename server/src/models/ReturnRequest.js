import { repository } from './store.js';

export const ReturnRequest = repository('returns', {
  status: 'Pending', // Pending | Approved | Rejected | Completed
  refundStatus: 'Pending', // Pending | Initiated | Refunded
  reason: '',
  images: [],
  adminNotes: '',
  createdAt: new Date().toISOString()
});
