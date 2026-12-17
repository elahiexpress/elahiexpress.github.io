// Real business details supplied by Elahi Express (Dec 2026). Do not invent
// anything here: hours, social links, rates and reviews are not confirmed.
export const BUSINESS = {
  name: "Elahi Express Private Limited",
  tagline: "Carrying the Emotions With Lots of Love.",
  phoneDisplay: "+91 78936 49168",
  phoneE164: "+917893649168",
  email: "info@elahiexpress.in",
  addressLines: ["Bramhana Palli Road, Beside Idga Masjid,", "Pulivendula, Andhra Pradesh – 516390, India."],
} as const;

export const telHref = `tel:${BUSINESS.phoneE164}`;
export const mailHref = `mailto:${BUSINESS.email}`;
export const waHref = (text?: string) =>
  `https://wa.me/${BUSINESS.phoneE164.replace("+", "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  "Bramhana Palli Road, Beside Idga Masjid, Pulivendula, Andhra Pradesh 516390, India"
)}`;
