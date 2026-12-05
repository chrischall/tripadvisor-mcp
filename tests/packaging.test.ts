import { describe, it, expect } from 'vitest';
import { join } from 'node:path';
import {
  checkManifestRoster,
  checkPackaging,
  checkReleaseFiles,
  listRegisteredTools,
} from '@chrischall/mcp-utils/test';
import { registerSearchTools } from '../src/tools/search.js';
import { registerLocationTools } from '../src/tools/location.js';
import { registerWebTools } from '../src/tools/web.js';

const root = join(import.meta.dirname, '..');

describe('packaging', () => {
  it('manifest.json, server.json, plugin files and .mcp.json are well-formed', () => {
    expect(checkPackaging({ root })).toEqual([]);
  });

  it('manifest.json lists exactly the registered tools', async () => {
    const registered = await listRegisteredTools([registerSearchTools, registerLocationTools, registerWebTools]);
    expect(checkManifestRoster({ root, registered, prefix: 'ta' })).toEqual([]);
  });

  it('release-please bumps every version-bearing file', () => {
    expect(checkReleaseFiles({ root })).toEqual([]);
  });
});
