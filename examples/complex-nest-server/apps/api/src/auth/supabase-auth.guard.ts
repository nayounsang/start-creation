import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import type { Request } from 'express';
import { IS_PUBLIC_KEY } from './public.decorator.js';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  private remoteJwks?: ReturnType<typeof createRemoteJWKSet>;

  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const token =
      request.headers.authorization?.match(/^Bearer ([^\s]+)$/i)?.[1];
    const supabaseUrl = this.config.get<string>('SUPABASE_URL');

    if (!token || !supabaseUrl) {
      throw new UnauthorizedException();
    }

    const issuer = new URL('/auth/v1', supabaseUrl).href.replace(/\/$/, '');
    const audience = 'authenticated';

    try {
      const secret = this.config.get<string>('SUPABASE_JWT_SECRET');

      if (secret) {
        await jwtVerify(token, new TextEncoder().encode(secret), {
          issuer,
          audience,
          algorithms: ['HS256'],
        });
      } else {
        this.remoteJwks ??= createRemoteJWKSet(
          new URL('/auth/v1/.well-known/jwks.json', supabaseUrl),
        );
        await jwtVerify(token, this.remoteJwks, {
          issuer,
          audience,
          algorithms: ['ES256', 'RS256'],
        });
      }

      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}
