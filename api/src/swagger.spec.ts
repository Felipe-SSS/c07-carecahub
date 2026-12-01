import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import type { OpenAPIObject } from '@nestjs/swagger';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { setupSwagger } from './swagger.js';

const crudResources = [
  ['group', 'Group', '{id}'],
  ['group-member', 'GroupMember', '{groupId}/{studentId}'],
  ['mentor', 'Mentor', '{id}'],
  ['project', 'Project', '{id}'],
  ['repository', 'Repository', '{id}'],
  ['student', 'Student', '{id}'],
  ['teacher', 'Teacher', '{id}'],
  ['ticket', 'Ticket', '{id}'],
  ['user', 'User', '{id}'],
] as const;

describe('OpenAPI document', () => {
  let app: INestApplication;
  let document: OpenAPIObject;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    document = setupSwagger(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('identifies the CarecaHub API as an OpenAPI document', () => {
    expect(document.openapi).toMatch(/^3\./);
    expect(document.info).toMatchObject({ title: 'CarecaHub API', version: '1.0' });
  });

  it('registers the Swagger UI before the API starts', () => {
    expect(app.getHttpAdapter().getInstance()).toBeDefined();
    expect(document.paths['/user']).toHaveProperty('get');
    expect(document.paths['/queries/one-to-one/student-profiles']).toHaveProperty('get');
  });

  it('documents health and every current CRUD route', () => {
    expect(document.paths).toHaveProperty('/');

    for (const [resource, , key] of crudResources) {
      expect(document.paths[`/${resource}`]).toEqual(
        expect.objectContaining({ get: expect.any(Object), post: expect.any(Object) }),
      );
      expect(document.paths[`/${resource}/${key}`]).toEqual(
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

    for (const [resource, tag, key] of crudResources) {
      const collectionOperations = document.paths[`/${resource}`];
      const detailOperations = document.paths[`/${resource}/${key}`];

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

  it('documents concrete request and response schemas for CRUD writes', () => {
    for (const [resource, name, key] of crudResources) {
      const detail = document.paths[`/${resource}/${key}`];
      const writes = [
        ['Create', '201', document.paths[`/${resource}`]?.post],
        ['Update', '200', detail?.patch],
      ] as const;

      for (const [action, status, operation] of writes) {
        const schemaName = `${action}${name}Dto`;
        expect(operation?.requestBody).toMatchObject({
          content: { 'application/json': { schema: { $ref: `#/components/schemas/${schemaName}` } } },
        });
        const schema = document.components?.schemas?.[schemaName] as { properties?: object };
        expect(Object.keys(schema.properties ?? {}).length).toBeGreaterThan(0);
        expect(operation?.responses?.[status]).toMatchObject({
          content: { 'application/json': { schema: { $ref: `#/components/schemas/${name}Entity` } } },
        });
      }

      expect(detail?.delete?.responses?.['204']).toBeDefined();
    }
  });

  it('exposes an attribute filter in Swagger for every collection route', () => {
    const expectedFilters = {
      group: 'friendlyId',
      'group-member': 'groupId',
      mentor: 'registration',
      project: 'name',
      repository: 'projectId',
      student: 'registration',
      teacher: 'consultationHours',
      ticket: 'projectId',
      user: 'name',
    } as const;

    for (const [resource, parameter] of Object.entries(expectedFilters)) {
      expect(document.paths[`/${resource}`]?.get?.parameters).toEqual(
        expect.arrayContaining([expect.objectContaining({ in: 'query', name: parameter })]),
      );
    }
  });

  it('documents three SQL join queries for each relationship type', () => {
    for (const [type, tag] of [['one-to-one', '1:1'], ['one-to-many', '1:N'], ['many-to-many', 'N:N']]) {
      const queries = Object.entries(document.paths).filter(([path]) => path.startsWith(`/queries/${type}/`));
      expect(queries).toHaveLength(3);
      for (const [, operations] of queries) {
        expect(operations.get?.tags).toContain(`Queries - ${tag}`);
        expect(operations.get?.responses?.['200']).toMatchObject({
          content: { 'application/json': { schema: { type: 'array' } } },
        });
      }
    }
  });
});
