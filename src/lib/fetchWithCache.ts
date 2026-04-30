type CacheOpts = { revalidate?: number };

/**
 * GET fetch helper that caches responses with Next.js's revalidate
 * mechanism and fails open (returns null) on errors.
 */
export async function fetchWithCache<T>(url: string, opts: CacheOpts = {}): Promise<T | null> {
  const revalidate = opts.revalidate ?? 3600;
  try {
    const res = await fetch(url, { next: { revalidate } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
