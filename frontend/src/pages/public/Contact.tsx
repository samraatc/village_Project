import { useForm } from "react-hook-form";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import toast from "react-hot-toast";
import { useSettings } from "@/hooks/useSettings";
import { Seo } from "@/components/ui/Seo";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";

interface FormValues {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export default function Contact() {
  const { data: settings } = useSettings();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<FormValues>();

  const onSubmit = async (_values: FormValues) => {
    // In production this would POST to /contact or send via email service
    await new Promise((r) => setTimeout(r, 600));
    toast.success("Thank you — your message has been sent.");
    reset();
  };

  const mapsQuery =
    settings?.latitude && settings?.longitude
      ? `${settings.latitude},${settings.longitude}`
      : encodeURIComponent(
          [settings?.officeAddress, settings?.district, settings?.state, settings?.country]
            .filter(Boolean)
            .join(", ")
        );

  return (
    <>
      <Seo title="Contact us" description="Reach out to the village office for questions, suggestions, and partnership." />
      <div className="container-page">
        <header className="mb-6 sm:mb-8 max-w-2xl">
          <h1 className="section-title">Contact us</h1>
          <p className="section-sub">
            For questions, suggestions, or partnerships — we're listening.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="card p-5 sm:p-6 lg:col-span-3 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Your name"
                placeholder="Full name"
                {...register("name", { required: "Name is required" })}
                error={errors.name?.message}
              />
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                {...register("email", { required: "Email is required" })}
                error={errors.email?.message}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Phone (optional)" {...register("phone")} />
              <Input
                label="Subject"
                placeholder="Briefly describe your message"
                {...register("subject", { required: "Subject is required" })}
                error={errors.subject?.message}
              />
            </div>
            <Textarea
              label="Message"
              placeholder="How can we help?"
              rows={6}
              {...register("message", {
                required: "Message is required",
                minLength: { value: 10, message: "Please write at least 10 characters" },
              })}
              error={errors.message?.message}
            />
            <Button
              type="submit"
              loading={isSubmitting}
              rightIcon={<Send className="w-4 h-4" />}
            >
              Send message
            </Button>
          </form>

          {/* Office details + map */}
          <aside className="lg:col-span-2 space-y-4">
            <div className="card p-5 sm:p-6 space-y-3">
              <h2 className="font-display text-lg text-ink">Village office</h2>
              {settings?.officeAddress && (
                <div className="flex items-start gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-clay-600 mt-0.5 shrink-0" />
                  <span>{settings.officeAddress}</span>
                </div>
              )}
              {settings?.contactEmail && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-clay-600 shrink-0" />
                  <a className="hover:text-clay-700" href={`mailto:${settings.contactEmail}`}>
                    {settings.contactEmail}
                  </a>
                </div>
              )}
              {settings?.contactPhone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-clay-600 shrink-0" />
                  <a className="hover:text-clay-700" href={`tel:${settings.contactPhone}`}>
                    {settings.contactPhone}
                  </a>
                </div>
              )}
            </div>
            {mapsQuery && (
              <div className="card p-0 overflow-hidden">
                <iframe
                  title="Office location"
                  className="w-full aspect-[4/3]"
                  loading="lazy"
                  src={`https://maps.google.com/maps?q=${mapsQuery}&output=embed`}
                />
              </div>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}
