import { repository } from './store.js';

export const ORDER_STATUSES = [
  'Processing',
  'Packed',
  'Shipped',
  'Out for delivery',
  'Delivered',
  'Cancelled',
  'Return Requested',
  'Return Approved',
  'Returned',
  'Refund Initiated',
  'Refunded'
];

export const Order = repository('orders', {
  status: 'Processing',
  payment: { status: 'pending', method: 'online' },
  history: [],
  carrier: '',
  trackingNo: '',
  adminNotes: '',
  returnStatus: 'none',
  refundStatus: 'none'
});
