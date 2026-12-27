import 'reflect-metadata';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { <%= useCaseClass %> } from '<%= useCaseImport %>';
import { <%= controller %> } from './<%= name %>.controller';

describe('<%= controller %> HTTP', () => {
  const exec = vi.fn<<%= useCaseClass %>['exec']>();
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [<%= controller %>],
      providers: [{ provide: <%= useCaseClass %>, useValue: { exec } }],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    await app.init();
  });

  afterEach(async () => {
    if (app) await app.close();
    vi.clearAllMocks();
  });

  <% if (kind === 'cmd') { %>it('accepts an input object and returns the created resource', async () => {
    const input = { id: 'entity-1' };
    exec.mockResolvedValue({ ok: true, value: input });

    await request(app.getHttpServer())
      .post('/<%= moduleName %>')
      .send(input)
      .expect(201)
      .expect({ id: input.id });

    expect(exec).toHaveBeenCalledWith(input);
  });

  it('validates the request body', async () => {
    await request(app.getHttpServer()).post('/<%= moduleName %>').send({ id: 1 }).expect(400);

    expect(exec).not.toHaveBeenCalled();
  });
<% } else { %>it('passes the route id as an input object and returns the resource', async () => {
    const id = 'entity-1';
    exec.mockResolvedValue({ ok: true, value: { id } });

    await request(app.getHttpServer())
      .get(`/<%= moduleName %>/${id}`)
      .expect(200)
      .expect({ id });

    expect(exec).toHaveBeenCalledWith({ id });
  });

  it('maps missing entities to HTTP 404', async () => {
    exec.mockResolvedValue({ ok: false, error: { code: 'not-found' } });

    const response = await request(app.getHttpServer())
      .get('/<%= moduleName %>/missing')
      .expect(404);

    expect(response.body).toEqual({ statusCode: 404, message: 'Not Found' });
  });
<% } %>
  it('maps use-case errors to HTTP 500', async () => {
    exec.mockResolvedValue({ ok: false, error: { code: 'unexpected' } });

    const response = await request(app.getHttpServer())
      <% if (kind === 'cmd') { %>.post('/<%= moduleName %>')
      .send({ id: 'entity-1' })<% } else { %>.get('/<%= moduleName %>/entity-1')<% } %>
      .expect(500);

    expect(response.body).toEqual({ statusCode: 500, message: 'Internal Server Error' });
  });
});
