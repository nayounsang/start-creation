import { describe, expect, it } from 'vitest';
import { externalUrlSchema } from './ipc';

describe('external URL boundary', () => {
  const credentialUrl = ['https://', 'user:invalid', '@github.com'].join('');

  it('accepts HTTPS links on the approved hosts', () => {
    expect(
      externalUrlSchema.safeParse('https://github.com/electron/electron')
        .success,
    ).toBe(true);
  });

  it.each([
    'http://github.com',
    'https://example.com',
    credentialUrl,
    'https://github.com:8443',
  ])('rejects %s', (value) => {
    expect(externalUrlSchema.safeParse(value).success).toBe(false);
  });
});
