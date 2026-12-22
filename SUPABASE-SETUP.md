# Supabase Integration Setup Guide

## 1. Connection String Setup
In `server/.env`, set `DATABASE_URL` to your Supabase PostgreSQL connection URI:
```env
DATABASE_URL=postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
```

## 2. Row Level Security (RLS)
The `silk` schema enables Row Level Security (RLS) on all tables to prevent public client keys from bypassing backend authorization. All administrative operations use parameterized queries through the Node.js `pg` driver over TLS.

## 3. Seed Initial Data
Run the backend seed command:
```bash
cd server
npm run seed
```
This creates default categories (Sarees, Sudithar, Kids Wear), products (including Semi Taar & Grey Handloom Saree), default coupon `SILK10`, and the initial admin user.
