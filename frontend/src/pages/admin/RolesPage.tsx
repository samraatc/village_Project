import { Shield, ShieldCheck, Pencil, Users as UsersIcon, Eye } from "lucide-react";
import { Seo } from "@/components/ui/Seo";

const ROLES = [
  {
    role: "Super Admin",
    icon: ShieldCheck,
    tint: "bg-clay-50 text-clay-700",
    permissions: [
      "Full system access",
      "Manage admins and roles",
      "Approve / reject projects",
      "Access analytics dashboard",
      "Manage monetization & platform settings",
    ],
  },
  {
    role: "Admin",
    icon: Shield,
    tint: "bg-sage-100 text-sage-700",
    permissions: [
      "Add / update projects",
      "Manage contributions",
      "Approve comments",
      "Manage announcements",
      "Handle update requests",
      "Manage users",
    ],
  },
  {
    role: "Editor / Staff",
    icon: Pencil,
    tint: "bg-cream-200 text-cream-800",
    permissions: [
      "Draft content",
      "Upload project media",
      "Create announcements",
      "Submit project updates",
    ],
  },
  {
    role: "Public User",
    icon: Eye,
    tint: "bg-stone-100 text-stone-700",
    permissions: [
      "View projects",
      "View funding details",
      "Submit comments",
      "Submit update requests",
      "View announcements & transparency reports",
    ],
  },
];

export default function RolesPage() {
  return (
    <>
      <Seo title="Admin · Roles & permissions" noIndex />
      <header className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl text-ink">Roles & permissions</h1>
        <p className="text-sm text-ink-muted">
          A reference for the platform's role-based access control. Adjust individual user roles in
          the Users module.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {ROLES.map((r) => (
          <div key={r.role} className="card p-5 sm:p-6">
            <div className="flex items-center gap-3 mb-3">
              <span className={`w-10 h-10 rounded-xl grid place-items-center ${r.tint}`}>
                <r.icon className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-display text-lg text-ink">{r.role}</h2>
                <div className="text-xs text-ink-muted inline-flex items-center gap-1">
                  <UsersIcon className="w-3 h-3" /> Hierarchical role
                </div>
              </div>
            </div>
            <ul className="space-y-1.5">
              {r.permissions.map((p) => (
                <li key={p} className="text-sm text-ink-muted flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-clay-500 shrink-0" /> {p}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
