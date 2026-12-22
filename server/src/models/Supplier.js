import { repository } from './store.js';

export const Supplier = repository('suppliers', {
  name: '',
  phone: '',
  email: '',
  address: '',
  productsSupplied: [],
  notes: ''
});
