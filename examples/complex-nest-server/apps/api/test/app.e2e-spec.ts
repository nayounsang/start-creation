import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { AppModule } from '../src/app.module.js';
import { configureHttp } from '../src/app.setup.js';
import { SignJWT } from 'jose';
import request from 'supertest';

describe('API', () => {
  let app: INestApplication<Server>;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication<INestApplication<Server>>();
    configureHttp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('answers the public health request', async () => {
    await request(app.getHttpServer())
      .get('/health')
      .expect(200, { status: 'ok' });
  });

  it('blocks a request without a sign-in token', async () => {
    await request(app.getHttpServer())
      .post('/example/echo')
      .send({ message: 'hello' })
      .expect(401);
  });

  it('checks a protected request against the shared contract', async () => {
    const secret = process.env['SUPABASE_JWT_SECRET'];

    if (!secret) {
      throw new Error('The test token key was not created.');
    }

    const token = await new SignJWT({ sub: 'test-user' })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuer('https://test.supabase.invalid/auth/v1')
      .setAudience('authenticated')
      .setExpirationTime('2m')
      .sign(new TextEncoder().encode(secret));

    await request(app.getHttpServer())
      .post('/example/echo')
      .set('Authorization', 'Bearer ' + token)
      .send({ message: 12 })
      .expect(400);

    await request(app.getHttpServer())
      .post('/example/echo')
      .set('Authorization', 'Bearer ' + token)
      .send({ message: 'hello' })
      .expect(201, { message: 'hello' });
  });
});
