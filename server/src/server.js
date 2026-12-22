import bcrypt from 'bcryptjs';
import app from './app.js';
import { env } from './config/env.js';
import { connectDb, disconnect } from './config/db.js';
import { User } from './models/User.js';
import { Category } from './models/Category.js';
import { Coupon } from './models/Coupon.js';
import { addSemiTaar } from './catalogue.js';
import { slugify } from './utils/http.js';

try {
  await connectDb();

  // Auto-seed admin user accounts
  const emailsToSeed = [
    { email: (env.SEED_ADMIN_EMAIL || 'shivanisilks2024@gmail.com').toLowerCase(), pass: env.SEED_ADMIN_PASSWORD || 'admin123456' },
    { email: 'admin@shivanisilks.com', pass: 'AdminPassword123!' }
  ];

  for (const { email, pass } of emailsToSeed) {
    const existing = await User.findOne({ email });
    if (!existing) {
      console.log(`Seeding admin account: ${email}...`);
      await User.create({
        name: 'Store Admin',
        email,
        passwordHash: await bcrypt.hash(pass, 12),
        role: 'admin',
        status: 'active'
      });
    }
  }

  // Auto-seed categories and catalog sarees if database is fresh
  const catCount = await Category.countDocuments();
  if (catCount === 0) {
    console.log('Seeding initial categories, coupons and catalog items...');
    for (const name of ['Sarees', 'Sudithar', 'Kids Wear']) {
      await Category.findOneAndUpdate({ name }, { name, slug: slugify(name) }, { upsert: true });
    }
    await Coupon.findOneAndUpdate({ code: 'SILK10' }, { code: 'SILK10', pct: 10 }, { upsert: true });
    await addSemiTaar().catch(() => {});
  }

  console.log('✅ Admin accounts & catalog initialized successfully!');
} catch (err) {
  console.error('Failed during server initialization:', err);
}

const server = app.listen(env.PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 SHIVANI SILKS API Server is running on port ${env.PORT}`);
  console.log(`👉 API Endpoint: http://localhost:${env.PORT}/api/v1`);
  console.log(`👉 Readiness Check: http://localhost:${env.PORT}/ready`);
  console.log(`=======================================================`);
});

const shutdown = (signal) => {
  console.log(`${signal} received, shutting down server...`);
  server.close(async () => {
    await disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
};

['SIGTERM', 'SIGINT'].forEach((s) => process.on(s, () => shutdown(s)));
