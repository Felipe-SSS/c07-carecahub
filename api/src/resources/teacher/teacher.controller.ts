import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNoContentResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { TeacherService } from './teacher.service.js';
import { CreateTeacherDto } from './dto/create-teacher.dto.js';
import { UpdateTeacherDto } from './dto/update-teacher.dto.js';
import { TeacherEntity } from './entities/teacher.entity.js';
import { FindTeacherDto } from './dto/find-teacher.dto.js';

@UsePipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
@ApiTags('Teacher')
@Controller('teacher')
export class TeacherController {
  constructor(private readonly teacherService: TeacherService) {}

  @Post()
  @ApiOperation({ summary: 'Cria uma especialização de professor para um usuário ativo' })
  @ApiCreatedResponse({ type: TeacherEntity })
  @ApiBadRequestResponse()
  @ApiNotFoundResponse()
  @ApiConflictResponse()
  create(@Body() createTeacherDto: CreateTeacherDto) {
    return this.teacherService.create(createTeacherDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista professores; use consultationHours para filtrar pelo horário' })
  @ApiOkResponse({ type: TeacherEntity, isArray: true })
  findAll(@Query() query: FindTeacherDto) {
    return this.teacherService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca professor por usuário' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: TeacherEntity })
  @ApiNotFoundResponse()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.teacherService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza professor' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: TeacherEntity })
  @ApiNotFoundResponse()
  update(@Param('id', ParseIntPipe) id: number, @Body() updateTeacherDto: UpdateTeacherDto) {
    return this.teacherService.update(id, updateTeacherDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a especialização de professor' })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.teacherService.delete(id);
  }
}
