# Database Setup Guide - Supabase PostgreSQL

## Schema Architecture (`silk` schema)
All application tables reside within the `silk` PostgreSQL schema.

### Tables Overview
1. `silk.users`: Customer accounts and admin staff credentials.
2. `silk.products`: Saree products catalog with prices, stock, MRP, images, variants.
3. `silk.categories`: Product categories and subcategories.
4. `silk.orders`: Amazon-style orders with tracking history and shipping addresses.
5. `silk.coupons`: Promotional discount coupons.
6. `silk.reviews`: Customer ratings and reviews.
7. `silk.expenses`: Financial accounting expense logs.
8. `silk.suppliers`: Silk saree suppliers directory.
9. `silk.inventory_logs`: Stock adjustment history audit logs.
10. `silk.returns`: Return & refund requests.
11. `silk.notifications`: Admin real-time alerts.
12. `silk.website_settings`: Website CMS settings.
13. `silk.activity_logs`: Admin audit logs.

---

## Executing Schema Migration
In Supabase SQL Editor, paste and execute `server/schema.sql`.

```sql
-- See server/schema.sql for the complete SQL migration file
```
