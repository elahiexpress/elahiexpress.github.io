// Prefixes public assets with the deploy base path (GitHub Pages serves from /<repo>).
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (path: string) => `${base}${path.startsWith("/") ? path : `/${path}`}`;
