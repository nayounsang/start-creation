import { randomBytes } from 'node:crypto';

process.env['SUPABASE_URL'] = 'https://test.supabase.invalid';
process.env['SUPABASE_JWT_SECRET'] = randomBytes(40).toString('base64url');
process.env['CORS_ORIGINS'] = 'http://localhost:5173';
