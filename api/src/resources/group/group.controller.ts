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
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateGroupDto } from './dto/create-group.dto.js';
import { FindGroupDto } from './dto/find-group.dto.js';
import { UpdateGroupDto } from './dto/update-group.dto.js';
import { GroupEntity } from './entities/group.entity.js';
import { GroupService } from './group.service.js';

@UsePipes(
  new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }),
)
@ApiTags('Group')
@Controller('group')
export class GroupController {
  constructor(private readonly groupService: GroupService) {}

  @Post()
  @ApiOperation({ summary: 'Cria um grupo' })
  @ApiBody({ type: CreateGroupDto })
  @ApiCreatedResponse({ type: GroupEntity })
  @ApiBadRequestResponse({ description: 'Dados de entrada inválidos' })
  @ApiNotFoundResponse({ description: 'Projeto ativo não encontrado' })
  @ApiConflictResponse({ description: 'Projeto já vinculado a um grupo' })
  create(@Body() dto: CreateGroupDto) {
    return this.groupService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista grupos ativos; use friendlyId para filtrar o grupo' })
  @ApiOkResponse({ type: GroupEntity, isArray: true })
  findAll(@Query() query: FindGroupDto) {
    return this.groupService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca um grupo ativo por identificador' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiOkResponse({ type: GroupEntity })
  @ApiBadRequestResponse({ description: 'Identificador inválido' })
  @ApiNotFoundResponse()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.groupService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza um grupo ativo' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({ type: UpdateGroupDto })
  @ApiOkResponse({ type: GroupEntity })
  @ApiBadRequestResponse({
    description: 'Dados de entrada ou identificador inválidos',
  })
  @ApiNotFoundResponse()
  @ApiConflictResponse({ description: 'Projeto já vinculado a um grupo' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateGroupDto) {
    return this.groupService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove logicamente um grupo ativo' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ description: 'Identificador inválido' })
  @ApiNotFoundResponse()
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.groupService.delete(id);
  }
}
