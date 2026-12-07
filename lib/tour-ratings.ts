import { createClient } from "@/lib/supabase/server";
import type { Tour } from "@/lib/tours";

type RatingAggregate = { sum: number; count: number };

export async function attachTourRatings(tours: Tour[]): Promise<Tour[]> {
  const ids = tours.map((tour) => tour.id).filter((id): id is string => Boolean(id));
  if (ids.length === 0) return tours;

  const supabase = await createClient();
  const { data } = await supabase
    .from("reviews")
    .select("tour_id, rating")
    .eq("published", true)
    .in("tour_id", ids);

  const aggregates = new Map<string, RatingAggregate>();
  for (const row of data ?? []) {
    if (!row.tour_id || typeof row.rating !== "number") continue;
    const current = aggregates.get(row.tour_id) ?? { sum: 0, count: 0 };
    current.sum += row.rating;
    current.count += 1;
    aggregates.set(row.tour_id, current);
  }

  return tours.map((tour) => {
    const aggregate = tour.id ? aggregates.get(tour.id) : undefined;
    if (!aggregate || aggregate.count === 0) return tour;
    return { ...tour, rating: aggregate.sum / aggregate.count, reviewCount: aggregate.count };
  });
}
