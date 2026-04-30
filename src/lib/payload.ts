import { getPayload } from 'payload';
import config from '../payload.config';

let cached: Awaited<ReturnType<typeof getPayload>> | null = null;

/**
 * Returns a memoized Payload instance for use in Server Components, Server
 * Actions, and Route Handlers. Do NOT import this from a Client Component —
 * Payload's Local API is server-only.
 */
export async function getPayloadInstance() {
  if (!cached) {
    cached = await getPayload({ config });
  }
  return cached;
}
