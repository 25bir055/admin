begin;
create schema if not exists silk;
revoke all on schema silk from public;

-- Categories table
create table if not exists silk.categories (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.categories enable row level security;
revoke all on silk.categories from public;
create unique index if not exists categories_key on silk.categories ((data->>'slug'));

-- Users table (Customers & Admin Staff)
create table if not exists silk.users (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.users enable row level security;
revoke all on silk.users from public;
create unique index if not exists users_key on silk.users ((data->>'email'));

-- Products table
create table if not exists silk.products (
 id text primary key, data jsonb not null check (data->>'_id'=id), check ((data->>'price')::numeric <= (data->>'mrp')::numeric and (data->>'stock')::int >= 0)
);
alter table silk.products enable row level security;
revoke all on silk.products from public;
create unique index if not exists products_key on silk.products ((data->>'slug'));

-- Orders table
create table if not exists silk.orders (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.orders enable row level security;
revoke all on silk.orders from public;
create unique index if not exists orders_key on silk.orders ((data->>'orderNo'));
create index if not exists orders_owner on silk.orders ((data->>'user'));

-- Reviews table
create table if not exists silk.reviews (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.reviews enable row level security;
revoke all on silk.reviews from public;
create unique index if not exists reviews_key on silk.reviews ((data->>'product'),(data->>'user'));

-- Coupons table
create table if not exists silk.coupons (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.coupons enable row level security;
revoke all on silk.coupons from public;
create unique index if not exists coupons_key on silk.coupons ((data->>'code'));

-- Custom Requests table
create table if not exists silk.custom_requests (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.custom_requests enable row level security;
revoke all on silk.custom_requests from public;

-- Expenses table
create table if not exists silk.expenses (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.expenses enable row level security;
revoke all on silk.expenses from public;

-- Suppliers table
create table if not exists silk.suppliers (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.suppliers enable row level security;
revoke all on silk.suppliers from public;

-- Inventory Adjustment History table
create table if not exists silk.inventory_logs (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.inventory_logs enable row level security;
revoke all on silk.inventory_logs from public;

-- Return & Refund Requests table
create table if not exists silk.returns (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.returns enable row level security;
revoke all on silk.returns from public;

-- Admin Notifications table
create table if not exists silk.notifications (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.notifications enable row level security;
revoke all on silk.notifications from public;

-- Website Content Settings table
create table if not exists silk.website_settings (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.website_settings enable row level security;
revoke all on silk.website_settings from public;

-- Admin Audit Activity Logs table
create table if not exists silk.activity_logs (
 id text primary key, data jsonb not null check (data->>'_id'=id)
);
alter table silk.activity_logs enable row level security;
revoke all on silk.activity_logs from public;

commit;
