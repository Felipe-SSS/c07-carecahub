import { applyDecorators, type Type } from '@nestjs/common';
import {
  ApiBody,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

type DtoClass = Type<unknown>;

const scaffoldDescription = 'Endpoint scaffold: contrato de domínio pendente.';
const scaffoldTextContent = {
  'text/html': {
    schema: { type: 'string', example: 'Resposta textual temporária do scaffold.' },
  },
};

export function ApiScaffoldController(
  tag: string,
  createDto: DtoClass,
  updateDto: DtoClass,
): ClassDecorator {
  return applyDecorators(ApiTags(tag), ApiExtraModels(createDto, updateDto));
}

export function ApiScaffoldCreate(dto: DtoClass): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Cria um registro scaffold' }),
    ApiBody({ type: dto }),
    ApiCreatedResponse({ description: scaffoldDescription, content: scaffoldTextContent }),
  );
}

export function ApiScaffoldFindAll(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Lista registros scaffold' }),
    ApiOkResponse({ description: scaffoldDescription, content: scaffoldTextContent }),
  );
}

export function ApiScaffoldFindOne(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Busca um registro scaffold por identificador' }),
    ApiParam({ name: 'id', type: Number, example: 1, description: 'Identificador esperado' }),
    ApiOkResponse({ description: scaffoldDescription, content: scaffoldTextContent }),
  );
}

export function ApiScaffoldUpdate(dto: DtoClass): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Atualiza um registro scaffold' }),
    ApiParam({ name: 'id', type: Number, example: 1, description: 'Identificador esperado' }),
    ApiBody({ type: dto }),
    ApiOkResponse({ description: scaffoldDescription, content: scaffoldTextContent }),
  );
}

export function ApiScaffoldDelete(): MethodDecorator {
  return applyDecorators(
    ApiOperation({ summary: 'Remove um registro scaffold' }),
    ApiParam({ name: 'id', type: Number, example: 1, description: 'Identificador esperado' }),
    ApiOkResponse({ description: scaffoldDescription, content: scaffoldTextContent }),
  );
}
