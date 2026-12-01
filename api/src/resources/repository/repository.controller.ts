import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateRepositoryDto } from './dto/create-repository.dto.js';
import { FindRepositoryDto } from './dto/find-repository.dto.js';
import { UpdateRepositoryDto } from './dto/update-repository.dto.js';
import { RepositoryEntity } from './entities/repository.entity.js';
import { RepositoryService } from './repository.service.js';

@UsePipes(
  new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }),
)
@ApiTags('Repository')
@Controller('repository')
export class RepositoryController {
  constructor(private readonly repositoryService: RepositoryService) {}

  @Post()
  @ApiOperation({ summary: 'Cria um repositório' })
  @ApiBody({ type: CreateRepositoryDto })
  @ApiCreatedResponse({ type: RepositoryEntity })
  @ApiBadRequestResponse({ description: 'Dados de entrada inválidos' })
  @ApiNotFoundResponse({ description: 'Projeto ativo não encontrado' })
  create(@Body() dto: CreateRepositoryDto) {
    return this.repositoryService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista repositórios ativos; use projectId para filtrar pelo projeto' })
  @ApiOkResponse({ type: RepositoryEntity, isArray: true })
  findAll(@Query() query: FindRepositoryDto) {
    return this.repositoryService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca um repositório ativo por identificador' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: RepositoryEntity })
  @ApiBadRequestResponse({ description: 'Identificador inválido' })
  @ApiNotFoundResponse()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.repositoryService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um repositório ativo' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({ type: UpdateRepositoryDto })
  @ApiOkResponse({ type: RepositoryEntity })
  @ApiBadRequestResponse({
    description: 'Dados de entrada ou identificador inválidos',
  })
  @ApiNotFoundResponse()
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRepositoryDto,
  ) {
    return this.repositoryService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove logicamente um repositório ativo' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ description: 'Identificador inválido' })
  @ApiNotFoundResponse()
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.repositoryService.delete(id);
  }
}
