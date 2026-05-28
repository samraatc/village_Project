import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Seo } from "@/components/ui/Seo";

export default function NotFound() {
  return (
    <>
      <Seo title="Not found" noIndex />
      <div className="container py-20 sm:py-28 lg:py-32 text-center">
        <div className="font-display text-7xl sm:text-8xl text-clay-700">404</div>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl text-ink">Page not found</h1>
        <p className="mt-2 text-ink-muted max-w-md mx-auto">
          The page you're looking for may have been moved or no longer exists.
        </p>
        <Link to="/" className="inline-block mt-6">
          <Button leftIcon={<Home className="w-4 h-4" />}>Back to home</Button>
        </Link>
      </div>
    </>
  );
}
