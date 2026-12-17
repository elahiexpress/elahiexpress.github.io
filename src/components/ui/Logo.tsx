import { asset } from "@/lib/asset";

/** The supplied Elahi Express logo, unchanged (transparent PNG exported to WebP). */
export function Logo({ className = "", priority = false }: { className?: string; priority?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset("/brand/elahi-express-logo-480.webp")}
      srcSet={`${asset("/brand/elahi-express-logo-480.webp")} 480w, ${asset("/brand/elahi-express-logo-960.webp")} 960w`}
      sizes="(min-width: 1024px) 160px, 140px"
      width={480}
      height={141}
      alt="Elahi Express"
      className={className}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}
