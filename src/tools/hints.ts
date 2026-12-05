import { mintMeta } from '@chrischall/mcp-utils/mint';

/**
 * Context-group hints (`_meta.mint`, built by `@chrischall/mcp-utils/mint`).
 *
 * Every tool here is a travel LOOKUP. TripAdvisor answers "find a place" and
 * "tell me about a place", never "what's new / due / on" for the person, so no
 * tool is canonical, and none names a `subject` (there is no listable set of
 * the person's own subjects — locations are searched, not owned) or a `when`
 * (no tool takes a date range).
 */
const travelMeta = mintMeta('travel');
const lookup = (aliases?: string[]) => travelMeta('lookup', { aliases });

/** Find a place by name. */
export const SEARCH_META = lookup(['restaurants', 'hotels', 'things to do', 'attractions', 'where to eat', 'where to stay', 'tripadvisor']);
/** Find places around a point. */
export const NEARBY_META = lookup(['near me', 'nearby', 'close by', 'around here', 'within walking distance']);
/** One place's details (API or the public page). */
export const DETAILS_META = lookup(['opening hours', 'phone number', 'address', 'rating']);
/** Several places' details at once. */
export const BATCH_META = lookup();
/** A place's photos. */
export const PHOTOS_META = lookup(['photos', 'pictures']);
/** A place's traveler reviews. */
export const REVIEWS_META = lookup(['reviews', 'what people say', 'is it any good']);
