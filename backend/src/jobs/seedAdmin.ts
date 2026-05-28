/**
 * Super Admin Seeder
 *
 * Usage:
 *   npm run seed:admin
 *
 * Reads from env (or defaults):
 *   SEED_ADMIN_NAME     (default: "Super Admin")
 *   SEED_ADMIN_EMAIL    (default: "superadmin@villageportal.local")
 *   SEED_ADMIN_PASSWORD (default: "ChangeMe@123")
 *   SEED_ADMIN_PHONE    (optional)
 *
 * Behavior:
 *   - If a user with the given email exists, it is promoted to super_admin
 *     and re-activated/verified (password is NOT changed).
 *   - Otherwise, a new super_admin user is created.
 *   - Also ensures Settings singleton exists.
 */
import { connectDB, disconnectDB } from "../config/db";
import { User } from "../models/User.model";
import { Settings } from "../models/Settings.model";
import { ROLES } from "../constants/roles";
import { logger } from "../config/logger";

async function run() {
  const name = process.env.SEED_ADMIN_NAME?.trim() || "Super Admin";
  const email = (process.env.SEED_ADMIN_EMAIL?.trim() || "superadmin@villageportal.local").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD?.trim() || "ChangeMe@123";
  const phone = process.env.SEED_ADMIN_PHONE?.trim();

  if (password.length < 8) {
    // eslint-disable-next-line no-console
    console.error("[seed:admin] SEED_ADMIN_PASSWORD must be at least 8 characters.");
    process.exit(1);
  }

  await connectDB();

  // Ensure singleton settings doc exists
  await Settings.getSingleton();

  let user = await User.findOne({ email });
  if (user) {
    user.role = ROLES.SUPER_ADMIN;
    user.isActive = true;
    user.isVerified = true;
    if (phone) user.phone = phone;
    await user.save();
    logger.info(`[seed:admin] Existing user promoted to SUPER_ADMIN → ${email}`);
  } else {
    user = await User.create({
      name,
      email,
      phone,
      password, // will be hashed by pre("save") hook
      role: ROLES.SUPER_ADMIN,
      isActive: true,
      isVerified: true,
    });
    logger.info(`[seed:admin] Super admin created → ${email}`);
  }

  // eslint-disable-next-line no-console
  console.log(`
✓ Super admin ready
   Name:     ${user.name}
   Email:    ${user.email}
   Password: ${process.env.SEED_ADMIN_PASSWORD ? "<from SEED_ADMIN_PASSWORD env>" : password}
   Role:     ${user.role}

→ Sign in at: ${process.env.FRONTEND_URL ?? "http://localhost:5173"}/login
`);

  await disconnectDB();
  process.exit(0);
}

run().catch((err) => {
  logger.error("[seed:admin] failed", err);
  process.exit(1);
});
