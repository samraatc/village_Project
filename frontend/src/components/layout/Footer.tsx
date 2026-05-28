import { Link } from "react-router-dom";
import { Mail, MapPin, Phone, Facebook, Twitter, Instagram, Youtube } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";

const footerNav = [
  {
    title: "Discover",
    links: [
      { label: "Projects", to: "/projects" },
      { label: "Contributions", to: "/contributions" },
      { label: "Transparency", to: "/transparency" },
      { label: "Announcements", to: "/announcements" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Blog", to: "/blog" },
      { label: "Gallery", to: "/gallery" },
      { label: "Submit Update", to: "/account/requests" },
      { label: "About village", to: "/about" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", to: "/login" },
      { label: "Contact", to: "/contact" },
    ],
  },
];

export function Footer() {
  const { data: settings } = useSettings();
  const year = new Date().getFullYear();
  const socials = settings?.socials ?? {};

  return (
    <footer className="bg-ink text-cream-50 mt-16">
      <div className="container py-10 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-xl bg-gradient-warm grid place-items-center">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="currentColor" aria-hidden>
                  <path d="M4 14 L12 4 L20 14 H17 V20 H7 V14 Z" />
                </svg>
              </span>
              <div>
                <div className="font-display text-lg font-semibold">{settings?.villageName ?? "Village Portal"}</div>
                <div className="text-xs text-cream-200/70">
                  {settings?.villageTagline ?? "Building tomorrow, together"}
                </div>
              </div>
            </div>
            <p className="mt-4 text-sm text-cream-200/70 max-w-xs">
              A transparent platform for development projects, public contributions, and community
              accountability.
            </p>
            <div className="flex gap-3 mt-5">
              {socials.facebook && (
                <a href={socials.facebook} aria-label="Facebook" className="p-2 rounded-lg bg-white/5 hover:bg-white/10">
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {socials.twitter && (
                <a href={socials.twitter} aria-label="Twitter" className="p-2 rounded-lg bg-white/5 hover:bg-white/10">
                  <Twitter className="w-4 h-4" />
                </a>
              )}
              {socials.instagram && (
                <a href={socials.instagram} aria-label="Instagram" className="p-2 rounded-lg bg-white/5 hover:bg-white/10">
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {socials.youtube && (
                <a href={socials.youtube} aria-label="YouTube" className="p-2 rounded-lg bg-white/5 hover:bg-white/10">
                  <Youtube className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {footerNav.map((col) => (
            <div key={col.title}>
              <h4 className="font-display text-base mb-3">{col.title}</h4>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-sm text-cream-200/70 hover:text-cream-50 transition">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-cream-200/70">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {settings?.contactEmail && (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> {settings.contactEmail}
              </span>
            )}
            {settings?.contactPhone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> {settings.contactPhone}
              </span>
            )}
            {settings?.officeAddress && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> {settings.officeAddress}
              </span>
            )}
          </div>
          <div>© {year} {settings?.villageName ?? "Village Portal"}. All rights reserved.</div>
        </div>
      </div>
    </footer>
  );
}
