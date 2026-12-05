import { join } from 'node:path';
import { defineServerBootSuite } from '@chrischall/mcp-utils/test';

// End-to-end boot guard: the .mcpb bundle (no node_modules) and the npm bin
// both answer tools/list with no credentials, as a host does at install time.
defineServerBootSuite({
  root: join(import.meta.dirname, '..'),
  minTools: 5, // a floor: tests/index.test.ts owns the exact roster
  mustInclude: ['ta_search_locations', 'ta_get_location_details'],
  blankEnv: ['TRIPADVISOR_API_KEY'],
});
