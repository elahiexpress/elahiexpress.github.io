import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  body,
  align = "left",
  tone = "light",
  id,
  children,
}: {
  eyebrow: string;
  title: string;
  body?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
  id?: string;
  children?: ReactNode;
}) {
  const center = align === "center";
  const dark = tone === "dark";
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p
        data-reveal
        className={`eyebrow ${dark ? "!border-white/15 !bg-white/10 !text-brand-green" : ""}`}
      >
        <span className="size-1.5 rounded-full bg-current" />
        {eyebrow}
      </p>
      <h2 id={id} data-reveal data-reveal-delay="0.05" className={`section-title ${dark ? "!text-white" : ""}`}>
        {title}
      </h2>
      {body && (
        <p
          data-reveal
          data-reveal-delay="0.1"
          className={`section-body ${center ? "mx-auto" : ""} ${dark ? "!text-white/70" : ""}`}
        >
          {body}
        </p>
      )}
      {children}
    </div>
  );
}
