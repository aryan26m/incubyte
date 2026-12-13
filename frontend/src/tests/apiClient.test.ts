import { describe, expect, it } from 'vitest';
import { resolveApiBase } from '../api/client';

describe('resolveApiBase', () => {
  it('defaults to /api when env variable is absent or empty', () => {
    expect(resolveApiBase(undefined)).toBe('/api');
    expect(resolveApiBase('')).toBe('/api');
    expect(resolveApiBase('   ')).toBe('/api');
  });

  it('appends /api automatically when base origin lacks /api suffix and strips trailing slashes', () => {
    expect(resolveApiBase('https://incubyte-1-vb5x.onrender.com')).toBe(
      'https://incubyte-1-vb5x.onrender.com/api'
    );
    expect(resolveApiBase('https://incubyte-1-vb5x.onrender.com/')).toBe(
      'https://incubyte-1-vb5x.onrender.com/api'
    );
    expect(resolveApiBase('https://incubyte-1-vb5x.onrender.com/api')).toBe(
      'https://incubyte-1-vb5x.onrender.com/api'
    );
    expect(resolveApiBase('https://incubyte-1-vb5x.onrender.com/api/')).toBe(
      'https://incubyte-1-vb5x.onrender.com/api'
    );
  });
});
