/**
 * Prefixes a public asset path with Vite's configured base URL.
 *
 * With the default base `/` (local dev, tests, custom-domain production) this returns the
 * path unchanged. When the site is built for a subpath — e.g. GitHub Pages at
 * `/color-n-creation/` — it keeps runtime-referenced public files (logos, stills, posters)
 * resolving instead of pointing at the domain root.
 */
export function withBase(path: string, base: string = import.meta.env.BASE_URL || '/'): string {
  return `${base.replace(/\/?$/, '/')}${path.replace(/^\//, '')}`;
}
