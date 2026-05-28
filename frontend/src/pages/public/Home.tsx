import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  HandCoins,
  FolderKanban,
  ShieldCheck,
  Megaphone,
  Users,
  TrendingUp,
} from "lucide-react";
import { announcementsApi, projectsApi, contributionsApi } from "@/api/endpoints";
import { useSettings } from "@/hooks/useSettings";
import { Button } from "@/components/ui/Button";
import { Seo } from "@/components/ui/Seo";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { currency, compactNumber } from "@/lib/cn";

export default function Home() {
  const { data: settings } = useSettings();
  const { data: projects, isLoading: pLoading } = useQuery({
    queryKey: ["projects", { isFeatured: true, limit: 6 }],
    queryFn: () => projectsApi.list({ isFeatured: true, limit: 6 }),
  });
  const { data: stats } = useQuery({
    queryKey: ["projects", "stats"],
    queryFn: projectsApi.stats,
  });
  const { data: contribStats } = useQuery({
    queryKey: ["contributions", "stats"],
    queryFn: () => contributionsApi.stats(),
  });
  const { data: announcements } = useQuery({
    queryKey: ["announcements", { limit: 3 }],
    queryFn: () => announcementsApi.list({ limit: 3 }),
  });

  const villageName = settings?.villageName ?? "Our Village";

  return (
    <>
      <Seo
        title="Home"
        description={`Transparent development tracking for ${villageName}. Projects, contributions, and accountability — all in one public portal.`}
      />

      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-mesh">
        <div className="container py-12 sm:py-16 lg:py-24 xl:py-28 relative">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-clay-50 text-clay-700 px-3 py-1 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              Civic transparency portal
            </span>
            <h1 className="mt-4 font-display text-3xl xs:text-4xl sm:text-5xl lg:text-6xl font-semibold text-ink leading-tight text-balance">
              Building tomorrow,{" "}
              <span className="bg-clip-text text-transparent bg-gradient-warm">together</span>
            </h1>
            <p className="mt-4 sm:mt-5 text-base sm:text-lg text-ink-muted max-w-2xl text-pretty">
              {settings?.description ??
                `Track every development project in ${villageName}, see exactly where every rupee is spent, and contribute to a village built on transparency and shared accountability.`}
            </p>
            <div className="mt-6 sm:mt-8 flex flex-col xs:flex-row gap-3">
              <Link to="/projects">
                <Button size="lg" rightIcon={<ArrowRight className="w-4 h-4" />} fullWidth>
                  Explore projects
                </Button>
              </Link>
              <Link to="/transparency">
                <Button size="lg" variant="outline" fullWidth>
                  See transparency reports
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Stat strip */}
          <div className="mt-10 sm:mt-12 lg:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                icon: FolderKanban,
                label: "Total Projects",
                value: stats?.totals.count ?? 0,
                fmt: compactNumber,
              },
              {
                icon: TrendingUp,
                label: "Avg Progress",
                value: stats?.totals.avgProgress ?? 0,
                fmt: (v: number) => `${Math.round(v)}%`,
              },
              {
                icon: HandCoins,
                label: "Total Funding",
                value: contribStats?.totals.total ?? 0,
                fmt: currency,
              },
              {
                icon: Users,
                label: "Contributors",
                value: contribStats?.totals.count ?? 0,
                fmt: compactNumber,
              },
            ].map(({ icon: Icon, label, value, fmt }) => (
              <motion.div
                key={label}
                whileHover={{ y: -2 }}
                className="card p-4 sm:p-5 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm text-ink-muted">{label}</span>
                  <span className="w-8 h-8 rounded-lg bg-clay-50 text-clay-600 grid place-items-center">
                    <Icon className="w-4 h-4" />
                  </span>
                </div>
                <div className="font-display text-xl sm:text-2xl lg:text-3xl font-semibold text-ink">
                  {fmt(Number(value || 0))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured projects */}
      <section className="container py-12 sm:py-16">
        <div className="flex items-end justify-between mb-6 sm:mb-8">
          <div>
            <h2 className="section-title">Featured projects</h2>
            <p className="section-sub">
              Spotlight initiatives shaping the future of our community.
            </p>
          </div>
          <Link
            to="/projects"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-clay-700 hover:text-clay-800"
          >
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {pLoading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : (projects?.items ?? []).map((p) => <ProjectCard key={p._id} project={p} />)}
        </div>
        <div className="sm:hidden text-center mt-6">
          <Link to="/projects">
            <Button variant="outline" rightIcon={<ArrowRight className="w-4 h-4" />}>
              View all projects
            </Button>
          </Link>
        </div>
      </section>

      {/* Why this matters */}
      <section className="container py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {[
            {
              icon: ShieldCheck,
              title: "Transparent by default",
              desc: "Every project, expense, and contribution is publicly auditable in real time.",
            },
            {
              icon: Megaphone,
              title: "Direct community voice",
              desc: "Submit corrections, news, and feedback — admin reviews ensure quality.",
            },
            {
              icon: TrendingUp,
              title: "Track progress, milestones, impact",
              desc: "Live status of every initiative, timeline view, and outcome reporting.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6">
              <div className="w-12 h-12 rounded-xl bg-sage-100 text-sage-700 grid place-items-center mb-3">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-lg text-ink">{title}</h3>
              <p className="text-sm text-ink-muted mt-1.5">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Announcements */}
      {(announcements?.items?.length ?? 0) > 0 && (
        <section className="container py-12 sm:py-16">
          <div className="flex items-end justify-between mb-6 sm:mb-8">
            <div>
              <h2 className="section-title">Latest announcements</h2>
              <p className="section-sub">Public notices, events, and important community updates.</p>
            </div>
            <Link
              to="/announcements"
              className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-clay-700 hover:text-clay-800"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {announcements!.items.slice(0, 3).map((a) => (
              <Link
                key={a._id}
                to={`/announcements/${a.slug}`}
                className="card-hover p-5 flex flex-col gap-3"
              >
                <span className="text-xs uppercase tracking-wide text-clay-600 font-medium">
                  {a.type}
                </span>
                <h3 className="font-display text-lg text-ink line-clamp-2">{a.title}</h3>
                <p className="text-sm text-ink-muted line-clamp-3">
                  {a.content.replace(/<[^>]+>/g, "")}
                </p>
                <span className="text-xs text-ink-muted mt-auto">
                  {a.publishedAt && new Date(a.publishedAt).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="container py-12 sm:py-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-warm p-8 sm:p-12 lg:p-16 text-center text-white">
          <div className="absolute inset-0 bg-gradient-mesh opacity-30" />
          <div className="relative max-w-2xl mx-auto">
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-balance">
              Have something to share with the village?
            </h2>
            <p className="mt-3 text-cream-50/90 text-balance">
              Submit corrections, report wrong data, or send us local news. Every update is
              reviewed by our admin team for quality and accuracy.
            </p>
            <div className="mt-6 flex flex-col xs:flex-row gap-3 justify-center">
              <Link to="/account/requests">
                <Button size="lg" variant="ghost" className="bg-white text-clay-700 hover:bg-cream-50" fullWidth>
                  Submit update request
                </Button>
              </Link>
              <Link to="/contact">
                <Button size="lg" variant="ghost" className="bg-white/10 text-white hover:bg-white/20" fullWidth>
                  Contact office
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
