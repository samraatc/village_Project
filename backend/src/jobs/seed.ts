/**
 * Bootstrap Seeder — runs in any environment.
 *
 * Creates ALL initial accounts (super admin, admin, editor, regular user)
 * plus sample projects, an announcement, and a transparency report so the
 * platform is immediately usable end-to-end.
 *
 * Idempotent: re-running won't duplicate accounts (it upserts by email).
 *
 * Run:
 *   npm run seed
 *
 * Configure via env (optional — sensible defaults provided):
 *   SEED_SUPERADMIN_EMAIL    (default: superadmin@village.local)
 *   SEED_SUPERADMIN_PASSWORD (default: Super@12345)
 *   SEED_ADMIN_EMAIL         (default: admin@village.local)
 *   SEED_ADMIN_PASSWORD      (default: Admin@12345)
 *   SEED_EDITOR_EMAIL        (default: editor@village.local)
 *   SEED_EDITOR_PASSWORD     (default: Editor@12345)
 *   SEED_USER_EMAIL          (default: user@village.local)
 *   SEED_USER_PASSWORD       (default: User@12345)
 */
import { connectDB, disconnectDB } from "../config/db";
import { User } from "../models/User.model";
import { Project } from "../models/Project.model";
import { Announcement } from "../models/Announcement.model";
import { TransparencyReport } from "../models/TransparencyReport.model";
import { Contribution } from "../models/Contribution.model";
import { Settings } from "../models/Settings.model";
import { ROLES, Role } from "../constants/roles";
import { PROJECT_CATEGORY, PROJECT_STATUS, CONTRIBUTION_TYPE } from "../constants/enums";
import { logger } from "../config/logger";

interface SeedUserSpec {
  name: string;
  email: string;
  password: string;
  role: Role;
}

async function ensureUser(spec: SeedUserSpec) {
  const email = spec.email.toLowerCase();
  let user = await User.findOne({ email });
  if (user) {
    user.role = spec.role;
    user.isActive = true;
    user.isVerified = true;
    if (user.name !== spec.name) user.name = spec.name;
    await user.save();
    logger.info(`  ✓ Updated existing → ${spec.role.padEnd(11)} ${email}`);
  } else {
    user = await User.create({
      name: spec.name,
      email,
      password: spec.password, // hashed by pre-save hook
      role: spec.role,
      isActive: true,
      isVerified: true,
    });
    logger.info(`  ✓ Created           → ${spec.role.padEnd(11)} ${email}`);
  }
  return user;
}

async function main() {
  await connectDB();
  await Settings.getSingleton();

  logger.info("Seeding accounts…");

  const superAdmin = await ensureUser({
    name: "Super Admin",
    email: process.env.SEED_SUPERADMIN_EMAIL ?? "superadmin@village.local",
    password: process.env.SEED_SUPERADMIN_PASSWORD ?? "Super@12345",
    role: ROLES.SUPER_ADMIN,
  });

  const admin = await ensureUser({
    name: "Platform Admin",
    email: process.env.SEED_ADMIN_EMAIL ?? "admin@village.local",
    password: process.env.SEED_ADMIN_PASSWORD ?? "Admin@12345",
    role: ROLES.ADMIN,
  });

  await ensureUser({
    name: "Content Editor",
    email: process.env.SEED_EDITOR_EMAIL ?? "editor@village.local",
    password: process.env.SEED_EDITOR_PASSWORD ?? "Editor@12345",
    role: ROLES.EDITOR,
  });

  await ensureUser({
    name: "Demo Resident",
    email: process.env.SEED_USER_EMAIL ?? "user@village.local",
    password: process.env.SEED_USER_PASSWORD ?? "User@12345",
    role: ROLES.USER,
  });

  // Sample projects (only if none exist)
  const projectCount = await Project.countDocuments();
  if (projectCount === 0) {
    logger.info("Seeding sample projects…");
    const projects = await Project.create([
      {
        title: "Main Road Reconstruction Phase 1",
        description:
          "Rebuilding the village's primary road with proper drainage and street lighting. Phase 1 covers 2.5km from the main square to the school.",
        summary: "Phase 1 of the main road rebuild — drainage, paving, and lighting.",
        category: PROJECT_CATEGORY.ROAD,
        status: PROJECT_STATUS.IN_PROGRESS,
        progress: 45,
        budget: 1_500_000,
        spent: 670_000,
        fundingSource: "State Government Grant",
        createdBy: admin._id,
        tags: ["road", "infrastructure", "phase-1"],
        isPublic: true,
        isFeatured: true,
      },
      {
        title: "Community Health Center Upgrade",
        description:
          "Modernising medical equipment and adding a maternity wing. New diagnostic lab and an emergency response unit are also planned.",
        summary: "Modern diagnostics, maternity wing, and emergency unit.",
        category: PROJECT_CATEGORY.HEALTH,
        status: PROJECT_STATUS.PLANNED,
        progress: 5,
        budget: 800_000,
        spent: 20_000,
        fundingSource: "NGO Partnership",
        createdBy: admin._id,
        tags: ["health", "infrastructure"],
        isPublic: true,
      },
      {
        title: "Solar Street Lighting Rollout",
        description:
          "Installing solar-powered LED street lights across all 12 lanes of the village. Cuts grid consumption and improves night safety.",
        summary: "Solar LED street lights for all 12 lanes.",
        category: PROJECT_CATEGORY.ELECTRICITY,
        status: PROJECT_STATUS.COMPLETED,
        progress: 100,
        budget: 450_000,
        spent: 432_000,
        fundingSource: "Government + community donations",
        createdBy: admin._id,
        tags: ["solar", "electricity"],
        isPublic: true,
        isFeatured: true,
      },
      {
        title: "Drinking Water Pipeline Network",
        description:
          "Replacing aging pipelines and adding two new overhead tanks for cleaner, reliable household supply.",
        summary: "Pipeline replacement and two new overhead tanks.",
        category: PROJECT_CATEGORY.WATER,
        status: PROJECT_STATUS.IN_PROGRESS,
        progress: 30,
        budget: 950_000,
        spent: 285_000,
        fundingSource: "Jal Jeevan Mission",
        createdBy: admin._id,
        tags: ["water", "infrastructure"],
        isPublic: true,
      },
    ]);
    logger.info(`  ✓ ${projects.length} projects created`);

    // Sample contributions
    await Contribution.create([
      {
        contributorName: "State Government",
        type: CONTRIBUTION_TYPE.GOVERNMENT,
        amount: 1_500_000,
        currency: "INR",
        purpose: "Road reconstruction grant",
        project: projects[0]._id,
        status: "received",
        recordedBy: admin._id,
      },
      {
        contributorName: "Saraswati Welfare Trust",
        type: CONTRIBUTION_TYPE.NGO,
        amount: 600_000,
        currency: "INR",
        purpose: "Health center medical equipment",
        project: projects[1]._id,
        status: "received",
        recordedBy: admin._id,
      },
      {
        contributorName: "Local community pool",
        type: CONTRIBUTION_TYPE.COMMUNITY,
        amount: 80_000,
        currency: "INR",
        purpose: "Solar lighting maintenance fund",
        project: projects[2]._id,
        status: "received",
        recordedBy: admin._id,
      },
    ]);
    logger.info("  ✓ Sample contributions recorded");
  }

  // Sample announcement
  if ((await Announcement.countDocuments()) === 0) {
    await Announcement.create({
      title: "Quarterly Gram Sabha — community meeting on Sunday",
      content:
        "The next Gram Sabha will be held this Sunday at 4pm in the community hall. Agenda: road project status, school upgrade proposal, and budget review. All residents are encouraged to attend.",
      type: "event",
      priority: "high",
      isPinned: true,
      isPublished: true,
      author: superAdmin._id,
    });
    logger.info("  ✓ Sample announcement created");
  }

  // Sample transparency report
  if ((await TransparencyReport.countDocuments()) === 0) {
    const now = new Date();
    const quarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
    await TransparencyReport.create({
      title: `Quarterly Transparency Report — ${quarterStart.toLocaleString("default", { month: "short" })} ${quarterStart.getFullYear()}`,
      period: { from: quarterStart, to: now },
      summary:
        "Aggregate funding received, project-wise spend, and budget utilization for the current quarter.",
      totalFunding: 2_180_000,
      totalSpent: 1_407_000,
      breakdown: [
        { category: "Roads", amount: 670_000 },
        { category: "Health", amount: 20_000 },
        { category: "Electricity", amount: 432_000 },
        { category: "Water", amount: 285_000 },
      ],
      highlights: [
        "Solar lighting project completed under budget by 4%",
        "Health center construction breaks ground next month",
      ],
      publishedBy: superAdmin._id,
      isPublished: true,
      publishedAt: new Date(),
    });
    logger.info("  ✓ Sample transparency report created");
  }

  await disconnectDB();

  // eslint-disable-next-line no-console
  console.log(`
======================================================
  SEED COMPLETE — login credentials
======================================================

  Super Admin :  ${process.env.SEED_SUPERADMIN_EMAIL ?? "superadmin@village.local"}  /  ${process.env.SEED_SUPERADMIN_PASSWORD ?? "Super@12345"}
  Admin       :  ${process.env.SEED_ADMIN_EMAIL ?? "admin@village.local"}       /  ${process.env.SEED_ADMIN_PASSWORD ?? "Admin@12345"}
  Editor      :  ${process.env.SEED_EDITOR_EMAIL ?? "editor@village.local"}      /  ${process.env.SEED_EDITOR_PASSWORD ?? "Editor@12345"}
  Public user :  ${process.env.SEED_USER_EMAIL ?? "user@village.local"}        /  ${process.env.SEED_USER_PASSWORD ?? "User@12345"}

  → Sign in at: ${process.env.FRONTEND_URL ?? "http://localhost:5173"}/login
  → Change these passwords immediately in production.

======================================================
`);

  process.exit(0);
}

main().catch((err) => {
  logger.error("Seed failed", err);
  process.exit(1);
});
