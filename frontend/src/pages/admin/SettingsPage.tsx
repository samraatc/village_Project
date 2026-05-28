import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import toast from "react-hot-toast";
import { settingsApi } from "@/api/endpoints";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Seo } from "@/components/ui/Seo";
import type { VillageSettings } from "@/types";

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["settings"], queryFn: settingsApi.get });
  const [form, setForm] = useState<Partial<VillageSettings>>({});

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const save = useMutation({
    mutationFn: (payload: Partial<VillageSettings>) => settingsApi.update(payload),
    onSuccess: () => {
      toast.success("Settings saved");
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
    onError: () => toast.error("Could not save settings"),
  });

  if (isLoading) return <Skeleton className="h-72" />;

  return (
    <>
      <Seo title="Admin · Settings" noIndex />
      <header className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl text-ink">Village settings</h1>
        <p className="text-sm text-ink-muted">
          Configure the village's identity, contact details, and platform preferences.
        </p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(form);
        }}
        className="space-y-6 max-w-3xl"
      >
        <section className="card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg text-ink">Identity</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Village name"
              value={form.villageName ?? ""}
              onChange={(e) => setForm({ ...form, villageName: e.target.value })}
            />
            <Input
              label="Tagline"
              value={form.villageTagline ?? ""}
              onChange={(e) => setForm({ ...form, villageTagline: e.target.value })}
            />
          </div>
          <Textarea
            label="About the village"
            rows={4}
            value={form.description ?? ""}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Primary color"
              type="color"
              value={form.primaryColor ?? "#b45a3c"}
              onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
            />
          </div>
        </section>

        <section className="card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg text-ink">Location</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="District"
              value={form.district ?? ""}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
            />
            <Input
              label="State"
              value={form.state ?? ""}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
            <Input
              label="Country"
              value={form.country ?? ""}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
            <Input
              label="Pincode"
              value={form.pincode ?? ""}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
            />
          </div>
          <Input
            label="Office address"
            value={form.officeAddress ?? ""}
            onChange={(e) => setForm({ ...form, officeAddress: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Latitude"
              type="number"
              step="any"
              value={form.latitude ?? ""}
              onChange={(e) => setForm({ ...form, latitude: Number(e.target.value) })}
            />
            <Input
              label="Longitude"
              type="number"
              step="any"
              value={form.longitude ?? ""}
              onChange={(e) => setForm({ ...form, longitude: Number(e.target.value) })}
            />
          </div>
        </section>

        <section className="card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg text-ink">Contact</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Contact email"
              type="email"
              value={form.contactEmail ?? ""}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            />
            <Input
              label="Contact phone"
              value={form.contactPhone ?? ""}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
            />
          </div>
        </section>

        <section className="card p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg text-ink">Social links</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Facebook URL"
              value={form.socials?.facebook ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  socials: { ...form.socials, facebook: e.target.value },
                })
              }
            />
            <Input
              label="Twitter URL"
              value={form.socials?.twitter ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  socials: { ...form.socials, twitter: e.target.value },
                })
              }
            />
            <Input
              label="Instagram URL"
              value={form.socials?.instagram ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  socials: { ...form.socials, instagram: e.target.value },
                })
              }
            />
            <Input
              label="YouTube URL"
              value={form.socials?.youtube ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  socials: { ...form.socials, youtube: e.target.value },
                })
              }
            />
          </div>
        </section>

        <section className="card p-5 sm:p-6 space-y-3">
          <h2 className="font-display text-lg text-ink">Features</h2>
          {(
            [
              ["commentsEnabled", "Enable public comments"],
              ["updateRequestsEnabled", "Enable community update requests"],
              ["publicContributionsEnabled", "Show contribution ledger publicly"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={Boolean(form.features?.[key])}
                onChange={(e) =>
                  setForm({
                    ...form,
                    features: { ...form.features!, [key]: e.target.checked } as never,
                  })
                }
              />
              {label}
            </label>
          ))}
        </section>

        <div className="flex justify-end">
          <Button
            type="submit"
            loading={save.isPending}
            leftIcon={<Save className="w-4 h-4" />}
          >
            Save changes
          </Button>
        </div>
      </form>
    </>
  );
}
