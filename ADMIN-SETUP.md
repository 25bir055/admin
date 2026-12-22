# SHIVANI SILKS Admin Portal - Setup Guide

## Overview
The Admin Portal is a dedicated Next.js application built for SHIVANI SILKS executive management, catalog curation, order fulfillment, inventory control, and financial reporting.

---

## Features
- **Authentication & Security**: Email/password JWT login, password reset flow, 2FA TOTP setup (Google Authenticator), session expiry, audit logs.
- **Executive Dashboard**: Today's Sales, Lifetime Revenue, Total Orders, Order Status Pipeline, Net Profit, Recharts charts, Recent Orders.
- **Product Management**: Full CRUD, Cloudinary/URL image gallery, variant colors, bulk Excel upload/export, duplicate, soft-delete & restore.
- **Amazon-Style Order Management**: Processing -> Order Placed -> Confirmed -> Packed -> Shipped -> Out for Delivery -> Delivered, PDF Invoice generation, shipping label, carrier tracking links.
- **Inventory Control**: Live stock adjustments, low stock alerts, stock valuation, supplier management.
- **Financial Accounting**: Expense logging, Net profit calculation, downloadable reports.
- **Website CMS**: Dynamic banners, announcement bar, policy page editor, store contact details, maintenance mode.
- **Staff & RBAC**: Roles (Super Admin, Manager, Staff, Accountant, Inventory Manager).

---

## Running the Admin Portal

### 1. Automated Launcher (Recommended)
Run the Windows launcher script in the project root:
```cmd
Start-Shivani-All.cmd
```
This automatically starts:
- Backend API on http://localhost:5000
- Customer Store on http://localhost:3000
- Admin Portal on http://localhost:3001

### 2. Manual Start
```bash
cd admin
npm install
npm run dev
```
Open [http://localhost:3001](http://localhost:3001) in your browser.

---

## Initial Admin Credentials
Seeded account created during database setup:
- **Email**: `admin@shivanisilks.com` (or value of `SEED_ADMIN_EMAIL` in `server/.env`)
- **Password**: `AdminPassword123!` (or value of `SEED_ADMIN_PASSWORD` in `server/.env`)
