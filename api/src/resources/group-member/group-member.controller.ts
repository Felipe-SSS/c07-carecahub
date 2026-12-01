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
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateGroupMemberDto } from './dto/create-group-member.dto.js';
import { FindGroupMemberDto } from './dto/find-group-member.dto.js';
import { UpdateGroupMemberDto } from './dto/update-group-member.dto.js';
import { GroupMemberEntity } from './entities/group-member.entity.js';
import { GroupMemberService } from './group-member.service.js';

@UsePipes(
  new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }),
)
@ApiTags('GroupMember')
@Controller('group-member')
export class GroupMemberController {
  constructor(private readonly groupMemberService: GroupMemberService) {}

  @Post()
  @ApiOperation({ summary: 'Adiciona um estudante ativo a um grupo' })
  @ApiCreatedResponse({ type: GroupMemberEntity })
  @ApiBadRequestResponse()
  @ApiNotFoundResponse()
  @ApiConflictResponse({
    description: 'O vínculo já existe ou o grupo já tem líder.',
  })
  create(@Body() dto: CreateGroupMemberDto) {
    return this.groupMemberService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista vínculos de estudantes em grupos ativos; use groupId para filtrar pelo grupo' })
  @ApiOkResponse({ type: GroupMemberEntity, isArray: true })
  findAll(@Query() query: FindGroupMemberDto) {
    return this.groupMemberService.findAll(query);
  }

  @Get(':groupId/:studentId')
  @ApiOperation({ summary: 'Busca um vínculo pela dupla grupo e estudante' })
  @ApiParam({ name: 'groupId', type: Number })
  @ApiParam({ name: 'studentId', type: Number })
  @ApiOkResponse({ type: GroupMemberEntity })
  @ApiNotFoundResponse()
  findOne(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Param('studentId', ParseIntPipe) studentId: number,
  ) {
    return this.groupMemberService.findOne(groupId, studentId);
  }

  @Patch(':groupId/:studentId')
  @ApiOperation({
    summary: 'Define ou remove a liderança de um membro do grupo',
  })
  @ApiParam({ name: 'groupId', type: Number })
  @ApiParam({ name: 'studentId', type: Number })
  @ApiOkResponse({ type: GroupMemberEntity })
  @ApiBadRequestResponse()
  @ApiNotFoundResponse()
  @ApiConflictResponse({ description: 'O grupo já tem outro líder.' })
  update(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Param('studentId', ParseIntPipe) studentId: number,
    @Body() dto: UpdateGroupMemberDto,
  ) {
    return this.groupMemberService.update(groupId, studentId, dto);
  }

  @Delete(':groupId/:studentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove o vínculo do estudante com o grupo' })
  @ApiParam({ name: 'groupId', type: Number })
  @ApiParam({ name: 'studentId', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  delete(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Param('studentId', ParseIntPipe) studentId: number,
  ) {
    return this.groupMemberService.delete(groupId, studentId);
  }
}
