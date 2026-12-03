---
name: backend-conventions
description: Use when designing or changing NestJS modules, shared API contracts, authentication, request validation, or server runtime settings.
---

# Backend conventions

Use the current official NestJS and Turborepo documentation. Do not install an unreviewed community NestJS skill.

- Keep each server capability in a Nest module with its controller and provider.
- Put request and response schemas in `packages/contracts`. Export inferred types from the same Zod schemas.
- Use Nest's built-in `StandardSchemaValidationPipe`. Attach the shared schema to each request parameter.
- Read configuration with `@nestjs/config` and validate it at startup. Keep real keys out of the repository.
- Require a verified Supabase access token by default. Mark a route public only when it must be public.
- Set Helmet, an explicit CORS origin list, and request limits. Never log tokens or personal data.
- A service role bypasses Supabase row-level security. Check access in the server before using it.
- Add a small API test for each new request boundary, access rule, or shared contract.

Official references:

- https://docs.nestjs.com/modules
- https://docs.nestjs.com/application/validation
- https://docs.nestjs.com/techniques/configuration
- https://docs.nestjs.com/security/authentication
- https://docs.nestjs.com/security/helmet
- https://docs.nestjs.com/security/rate-limiting
- https://turborepo.com/docs
