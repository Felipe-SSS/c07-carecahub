import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import type { OpenAPIObject } from '@nestjs/swagger';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { createSwaggerDocument } from './swagger.js';

const scaffoldResources = [
  ['group', 'Group'],
  ['mentor', 'Mentor'],
  ['project', 'Project'],
  ['repository', 'Repository'],
  ['student', 'Student'],
  ['teacher', 'Teacher'],
  ['ticket', 'Ticket'],
] as const;

describe('OpenAPI document', () => {
  let app: INestApplication;
  let document: OpenAPIObject;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    await app.init();
    document = createSwaggerDocument(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it('identifies the CarecaHub API as an OpenAPI document', () => {
    expect(document.openapi).toMatch(/^3\./);
    expect(document.info).toMatchObject({ title: 'CarecaHub API', version: '1.0' });
  });

  it('documents health and every current CRUD route', () => {
    expect(document.paths).toHaveProperty('/');

    for (const [resource] of [...scaffoldResources, ['user', 'User'] as const]) {
      expect(document.paths[`/${resource}`]).toEqual(
        expect.objectContaining({ get: expect.any(Object), post: expect.any(Object) }),
      );
      expect(document.paths[`/${resource}/{id}`]).toEqual(
        expect.objectContaining({
          get: expect.any(Object),
          patch: expect.any(Object),
          delete: expect.any(Object),
        }),
      );
    }
  });

  it('describes the current health payload', () => {
    const response = document.paths['/']?.get?.responses?.['200'] as {
      content?: { 'text/html'?: { schema?: { type?: string; example?: unknown } } };
    };

    expect(response.content?.['text/html']?.schema).toMatchObject({
      type: 'string',
      example: JSON.stringify({ status: 'ok' }),
    });
  });

  it('groups all controllers under explicit tags', () => {
    const healthOperation = document.paths['/']?.get;

    expect(healthOperation?.tags).toContain('Health');

    for (const [resource, tag] of [...scaffoldResources, ['user', 'User'] as const]) {
      const collectionOperations = document.paths[`/${resource}`];
      const detailOperations = document.paths[`/${resource}/{id}`];

      for (const operation of [
        collectionOperations?.get,
        collectionOperations?.post,
        detailOperations?.get,
        detailOperations?.patch,
        detailOperations?.delete,
      ]) {
        expect(operation?.tags).toContain(tag);
      }
    }
  });

  it('documents a public User response without password', () => {
    const schema = document.components?.schemas?.UserEntity as {
      properties?: Record<string, unknown>;
    };

    expect(schema.properties).toEqual(
      expect.objectContaining({
        id: expect.any(Object),
        name: expect.any(Object),
        email: expect.any(Object),
        github: expect.any(Object),
      }),
    );
    expect(schema.properties).not.toHaveProperty('password');
    expect(schema.properties?.deletedAt).toMatchObject({
      type: 'string',
      format: 'date-time',
      nullable: true,
    });
    expect(document.paths['/user/{id}']?.delete?.responses?.['204']).toBeDefined();
  });

  it('maps every User update field as optional', () => {
    const schema = document.components?.schemas?.UpdateUserDto as {
      properties?: Record<string, unknown>;
      required?: string[];
    };

    expect(schema.properties).toEqual(
      expect.objectContaining({
        name: expect.any(Object),
        email: expect.any(Object),
        password: expect.any(Object),
        github: expect.any(Object),
      }),
    );
    expect(schema.required ?? []).not.toEqual(expect.arrayContaining(['name', 'email', 'password', 'github']));
  });

  it('includes named empty request schemas for each scaffold DTO', () => {
    for (const [, resource] of scaffoldResources) {
      for (const operation of ['Create', 'Update']) {
        const schema = document.components?.schemas?.[`${operation}${resource}Dto`] as {
          properties?: Record<string, unknown>;
        };

        expect(schema.properties ?? {}).toEqual({});
      }
    }
  });

  it('marks scaffold operations and maps their concrete empty DTOs', () => {
    for (const [resource, name] of scaffoldResources) {
      const create = document.paths[`/${resource}`]?.post;
      const update = document.paths[`/${resource}/{id}`]?.patch;

      expect(create?.summary).toContain('scaffold');
      expect(update?.summary).toContain('scaffold');
      expect(create?.requestBody).toEqual(
        expect.objectContaining({
          content: expect.objectContaining({
            'application/json': expect.objectContaining({
              schema: { $ref: `#/components/schemas/Create${name}Dto` },
            }),
          }),
        }),
      );
      expect(update?.requestBody).toEqual(
        expect.objectContaining({
          content: expect.objectContaining({
            'application/json': expect.objectContaining({
              schema: { $ref: `#/components/schemas/Update${name}Dto` },
            }),
          }),
        }),
      );
      expect(create?.responses['201']?.description).toContain('scaffold');
      expect(update?.responses['200']?.description).toContain('scaffold');
      expect(create?.responses['201']?.content?.['text/html']?.schema).toMatchObject({
        type: 'string',
      });
      expect(update?.responses['200']?.content?.['text/html']?.schema).toMatchObject({
        type: 'string',
      });
    }
  });
});
