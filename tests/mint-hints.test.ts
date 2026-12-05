import { describe, it, expect } from 'vitest';
import { expectMintHintContract, listRegisteredTools, mintHintReport } from '@chrischall/mcp-utils/test';
import { registerSearchTools } from '../src/tools/search.js';
import { registerLocationTools } from '../src/tools/location.js';
import { registerWebTools } from '../src/tools/web.js';

/**
 * Context-group hints (`_meta.mint`), read off the served tool list. Every
 * tool here is a travel lookup: TripAdvisor answers "find / tell me about a
 * place", never "what's new / due / on", so nothing is canonical and nothing
 * takes a subject or a date range. This table is the decision; the kit checks
 * the contract rules.
 */
const EXPECTED_BY_INTENT = {
  lookup: [
    'ta_get_location_details',
    'ta_get_location_photos',
    'ta_get_location_reviews',
    'ta_get_locations',
    'ta_search_locations',
    'ta_search_nearby',
    'ta_web_get_location',
  ],
};

const tools = () => listRegisteredTools([registerSearchTools, registerLocationTools, registerWebTools]);

describe('_meta.mint on every served tool', () => {
  it('meets the host contract: domain travel on every tool but the healthcheck', async () => {
    expectMintHintContract(await tools(), { prefix: 'ta', domain: 'travel', healthcheck: 'ta_web_healthcheck' });
  });

  it('declares the expected intents, with nothing canonical', async () => {
    const report = mintHintReport(await tools(), { prefix: 'ta', healthcheck: 'ta_web_healthcheck' });
    const sorted = Object.fromEntries(Object.entries(report.byIntent).map(([k, v]) => [k, [...v].sort()]));
    expect(sorted).toEqual(EXPECTED_BY_INTENT);
    expect(report.canonical).toEqual([]);
  });

  it('names no subject and no date range', async () => {
    const hinted = (await tools()).filter((t) => {
      const mint = (t._meta as { mint?: Record<string, unknown> } | undefined)?.mint;
      return mint && ('subject' in mint || 'when' in mint);
    });
    expect(hinted.map((t) => t.name)).toEqual([]);
  });

  it('gives the search tools the words a person says when looking for a place', async () => {
    const all = await tools();
    const aliases = (n: string) =>
      ((all.find((t) => t.name === n)?._meta as { mint?: { aliases?: string[] } } | undefined)?.mint?.aliases ?? []);
    expect(aliases('ta_search_locations')).toEqual(expect.arrayContaining(['restaurants', 'hotels']));
    expect(aliases('ta_search_nearby')).toEqual(expect.arrayContaining(['near me']));
    expect(aliases('ta_get_location_reviews')).toEqual(expect.arrayContaining(['reviews']));
  });
});
