import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNoContentResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { StudentService } from './student.service.js';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import { StudentEntity } from './entities/student.entity.js';
import { FindStudentDto } from './dto/find-student.dto.js';

@UsePipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
@ApiTags('Student')
@Controller('student')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Post()
  @ApiOperation({ summary: 'Cria uma especialização de estudante para um usuário ativo' })
  @ApiCreatedResponse({ type: StudentEntity })
  @ApiBadRequestResponse()
  @ApiNotFoundResponse()
  @ApiConflictResponse()
  create(@Body() createStudentDto: CreateStudentDto) {
    return this.studentService.create(createStudentDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista estudantes; use registration para filtrar pela matrícula' })
  @ApiOkResponse({ type: StudentEntity, isArray: true })
  findAll(@Query() query: FindStudentDto) {
    return this.studentService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca estudante por usuário' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: StudentEntity })
  @ApiNotFoundResponse()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.studentService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza estudante' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: StudentEntity })
  @ApiNotFoundResponse()
  @ApiConflictResponse()
  update(@Param('id', ParseIntPipe) id: number, @Body() updateStudentDto: UpdateStudentDto) {
    return this.studentService.update(id, updateStudentDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a especialização de estudante' })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  @ApiConflictResponse({ description: 'O estudante ainda participa de um grupo.' })
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.studentService.delete(id);
  }
}
