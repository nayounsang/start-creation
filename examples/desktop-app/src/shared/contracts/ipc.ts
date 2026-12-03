import { z } from 'zod';

export const ipcChannels = {
  appVersion: 'app:version',
  openExternal: 'external:open',
} as const;

const externalHosts = new Set(['electronjs.org', 'github.com']);

export const externalUrlSchema = z
  .string()
  .url()
  .refine((value) => {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      url.username === '' &&
      url.password === '' &&
      url.port === '' &&
      externalHosts.has(url.hostname)
    );
  });
