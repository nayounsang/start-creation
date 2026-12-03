import { z } from 'zod';

export const healthResponseSchema = z.strictObject({
  status: z.literal('ok'),
});

export const echoRequestSchema = z.strictObject({
  message: z.string().trim().min(1).max(160),
});

export const echoResponseSchema = z.strictObject({
  message: z.string(),
});

export type EchoRequest = z.infer<typeof echoRequestSchema>;
export type EchoResponse = z.infer<typeof echoResponseSchema>;
