import {
  Body,
  Controller,
  Get,
  INestApplication,
  Logger,
  Post,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { z } from 'zod';
import { AppModule } from '../../src/app.module.js';

const schema = z.object({ title: z.string().min(1) });

/** Test-only routes that exercise the app-wide providers registered in AppModule. */
@Controller('wiring')
class WiringController {
  @Post()
  create(@Body({ schema }) body: z.infer<typeof schema>) {
    return body;
  }

  @Get('boom')
  boom() {
    throw new Error('secret internal detail');
  }
}

describe('App-wide wiring (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [WiringController],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects a body that does not match its schema', async () => {
    const res = await request(app.getHttpServer())
      .post('/wiring')
      .send({ title: '' })
      .expect(400);

    expect(res.body).toMatchObject({ statusCode: 400, path: '/wiring' });
  });

  it('logs an unexpected error and hides its details from the client', async () => {
    const log = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => {});

    const res = await request(app.getHttpServer())
      .get('/wiring/boom')
      .expect(500);

    expect(res.body.message).toBe('Internal server error');
    expect(JSON.stringify(res.body)).not.toContain('secret internal detail');
    expect(log).toHaveBeenCalledWith(
      'secret internal detail',
      expect.any(String),
    );
    log.mockRestore();
  });
});
