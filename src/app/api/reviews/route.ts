import { NextResponse } from 'next/server';
import { fetchWithCache } from '@/lib/fetchWithCache';

export const revalidate = 3600;

interface PlaceDetailsResponse {
  result?: {
    reviews?: Array<{
      author_name?: string;
      rating?: number;
      text?: string;
      relative_time_description?: string;
    }>;
    rating?: number;
    user_ratings_total?: number;
  };
}

export async function GET() {
  const placeId = process.env.GOOGLE_PLACE_ID;
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!placeId || !apiKey) {
    return NextResponse.json({ reviews: [], rating: null, total: 0, configured: false });
  }
  const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=reviews,rating,user_ratings_total&key=${apiKey}`;
  const data = await fetchWithCache<PlaceDetailsResponse>(url, { revalidate: 3600 });
  if (!data) {
    return NextResponse.json({ reviews: [], rating: null, total: 0, error: true });
  }
  return NextResponse.json({
    reviews: data.result?.reviews ?? [],
    rating: data.result?.rating ?? null,
    total: data.result?.user_ratings_total ?? 0,
    configured: true,
  });
}
