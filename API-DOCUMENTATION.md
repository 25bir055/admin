# SHIVANI SILKS - Backend API Documentation

Base URL: `http://localhost:5000/api/v1`

## Authentication Routes (`/auth`)
- `POST /auth/register`: Register new customer.
- `POST /auth/login`: Admin/Customer sign in (supports 2FA).
- `GET /auth/me`: Get current authenticated user profile.
- `POST /auth/2fa/setup`: Generate 2FA TOTP secret & QR code.
- `POST /auth/2fa/verify`: Verify & activate 2FA.
- `POST /auth/forgot-password`: Request password reset token.
- `POST /auth/reset-password`: Reset password using token.

## Product Routes (`/products`)
- `GET /products`: List products with search, category filter, flag filters, and pagination.
- `GET /products/:slug`: Get single product details.
- `POST /products`: [Admin] Create new product.
- `PATCH /products/:id`: [Admin] Edit product.
- `POST /products/:id/duplicate`: [Admin] Duplicate product.
- `PATCH /products/:id/restore`: [Admin] Restore soft-deleted product.
- `DELETE /products/:id`: [Admin] Soft delete product.

## Order Routes (`/orders`)
- `POST /orders`: Checkout and place new order.
- `POST /orders/track`: Guest/Customer order tracking by orderNo and phone.
- `GET /orders/mine`: Get logged in customer order history.
- `GET /orders`: [Admin] List all orders.
- `PATCH /orders/:id/status`: [Admin] Update order status, courier, tracking AWB number.

## Admin Portal Management (`/admin`)
- `GET /admin/stats`: Get dashboard KPIs.
- `GET /admin/charts`: Get Recharts analytics data.
- `GET /admin/staff`: Get staff list.
- `POST /admin/staff`: Create new staff account.
- `GET /admin/inventory`: Get live stock & valuation.
- `POST /admin/inventory/adjust`: Log stock adjustment.
- `GET /admin/expenses`: List expenses.
- `POST /admin/expenses`: Record expense.
- `GET /admin/website`: Get website CMS settings.
- `POST /admin/website`: Save website CMS settings.
- `GET /admin/reports/pdf/invoice/:orderId`: Download PDF Invoice.
- `GET /admin/reports/excel/:type`: Download Excel spreadsheet.
