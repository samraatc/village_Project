import { useSettings } from "@/hooks/useSettings";
import { Seo } from "@/components/ui/Seo";
import { MapPin, Mail, Phone, Building2, Sparkles } from "lucide-react";

export default function About() {
  const { data: settings } = useSettings();
  const village = settings?.villageName ?? "Our Village";

  return (
    <>
      <Seo
        title={`About ${village}`}
        description={`${village} — history, governance, and community at a glance.`}
      />

      <section className="bg-gradient-mesh">
        <div className="container py-12 sm:py-16 lg:py-20">
          <span className="inline-flex items-center gap-2 rounded-full bg-sage-100 text-sage-800 px-3 py-1 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" /> About our village
          </span>
          <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl text-ink leading-tight max-w-3xl text-balance">
            {village} — built on community, governed in transparency
          </h1>
          {settings?.villageTagline && (
            <p className="mt-3 text-lg text-ink-muted max-w-2xl">{settings.villageTagline}</p>
          )}
        </div>
      </section>

      <div className="container-page grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <article className="lg:col-span-2 space-y-6">
          {settings?.description ? (
            <div className="prose prose-stone max-w-none text-ink whitespace-pre-line">
              {settings.description}
            </div>
          ) : (
            <p className="text-ink-muted">
              Our village is a vibrant community committed to growth, transparency, and shared
              progress. From education and health to roads and clean water, every project we take
              on is built with the participation and accountability of every neighbour.
            </p>
          )}

          <section className="card p-5 sm:p-6">
            <h2 className="font-display text-xl text-ink mb-3">Governance & accountability</h2>
            <p className="text-sm text-ink-muted">
              We operate on principles of open data and public oversight. Every approved project,
              every contribution received, and every rupee spent is published here in real time.
              Residents can submit corrections, news, or update requests for admin review — building
              a record that the whole community can trust.
            </p>
          </section>
        </article>

        <aside className="card p-5 sm:p-6 h-fit space-y-3 text-sm">
          <h2 className="font-display text-lg text-ink">At a glance</h2>
          {settings?.district && (
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-clay-600" />
              <span>{settings.district}, {settings.state}</span>
            </div>
          )}
          {settings?.officeAddress && (
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-clay-600 mt-0.5" />
              <span>{settings.officeAddress}</span>
            </div>
          )}
          {settings?.contactEmail && (
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-clay-600" /> {settings.contactEmail}
            </div>
          )}
          {settings?.contactPhone && (
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-clay-600" /> {settings.contactPhone}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
