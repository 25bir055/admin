# Deployment Guide

## Production Environment Setup

### 1. Backend Server Deployment (Render / Railway / VPS)
- Set Environment Variables:
  - `NODE_ENV=production`
  - `PORT=5000`
  - `DATABASE_URL=...`
  - `JWT_SECRET=...`
  - `CLIENT_ORIGINS=https://shivanisilks.com,https://admin.shivanisilks.com`
- Start Command: `npm start`

### 2. Frontend Applications (Vercel / Netlify)
- Customer Website (`web/`):
  - Environment Variable: `NEXT_PUBLIC_API_URL=https://api.shivanisilks.com`
  - Build Command: `npm run build`
- Admin Portal (`admin/`):
  - Environment Variable: `NEXT_PUBLIC_API_URL=https://api.shivanisilks.com`
  - Build Command: `npm run build`
