import { describe, it, expect } from 'vitest';
import { annotationProblems, listRegisteredTools } from '@chrischall/mcp-utils/test';
import { registerSearchTools } from '../src/tools/search.js';
import { registerLocationTools } from '../src/tools/location.js';
import { registerWebTools } from '../src/tools/web.js';

const REGISTRARS = [registerSearchTools, registerLocationTools, registerWebTools];

describe('every tool is annotated truthfully', () => {
  it('passes the fleet annotation rules', async () => {
    expect(annotationProblems(await listRegisteredTools(REGISTRARS))).toEqual([]);
  });

  it('marks every tool open-world (each one reaches TripAdvisor)', async () => {
    const notOpen = (await listRegisteredTools(REGISTRARS)).filter((t) => t.annotations?.openWorldHint !== true);
    expect(notOpen.map((t) => t.name)).toEqual([]);
  });

  it('is read-only end to end (Terra has no write endpoints)', async () => {
    const writes = (await listRegisteredTools(REGISTRARS)).filter((t) => t.annotations?.readOnlyHint !== true);
    expect(writes.map((t) => t.name)).toEqual([]);
  });
});
