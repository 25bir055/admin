import { repository } from './store.js';

export const WebsiteSetting = repository('website_settings', {
  logoUrl: '',
  announcementBar: { enabled: true, text: 'Welcome to Shivani Silks - Pure Handloom & Designer Sarees' },
  banners: [],
  featuredCategoryIds: [],
  contact: {
    shopAddress: '123 Textile Street, Kanchipuram, Tamil Nadu 631501',
    phone: '+91 98765 43210',
    whatsapp: '+91 98765 43210',
    email: 'support@shivanisilks.com',
    instagram: 'https://instagram.com/shivanisilks',
    facebook: 'https://facebook.com/shivanisilks'
  },
  policies: {
    aboutUs: 'Shivani Silks brings you authentic handloom silk sarees, direct from master weavers.',
    privacyPolicy: 'Your personal data is encrypted and secure with us.',
    termsAndConditions: 'All purchases are subject to our standard terms of sale.',
    shippingPolicy: 'Free shipping on orders above ₹1,999 across India.',
    returnPolicy: '7-day return policy for eligible unworn items.'
  },
  faqs: [],
  maintenanceMode: false
});
