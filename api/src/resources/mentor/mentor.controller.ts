import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNoContentResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { MentorService } from './mentor.service.js';
import { CreateMentorDto } from './dto/create-mentor.dto.js';
import { UpdateMentorDto } from './dto/update-mentor.dto.js';
import { MentorEntity } from './entities/mentor.entity.js';
import { FindMentorDto } from './dto/find-mentor.dto.js';

@UsePipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }))
@ApiTags('Mentor')
@Controller('mentor')
export class MentorController {
  constructor(private readonly mentorService: MentorService) {}

  @Post()
  @ApiOperation({ summary: 'Cria uma especialização de mentor para um usuário ativo' })
  @ApiCreatedResponse({ type: MentorEntity })
  @ApiBadRequestResponse()
  @ApiNotFoundResponse({ description: 'Usuário ativo não encontrado' })
  @ApiConflictResponse({ description: 'Matrícula ou especialização já cadastrada' })
  create(@Body() createMentorDto: CreateMentorDto) {
    return this.mentorService.create(createMentorDto);
  }

  @Get()
  @ApiOperation({ summary: 'Lista mentores; use registration para filtrar pela matrícula' })
  @ApiOkResponse({ type: MentorEntity, isArray: true })
  findAll(@Query() query: FindMentorDto) {
    return this.mentorService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Busca mentor por usuário' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: MentorEntity })
  @ApiNotFoundResponse()
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.mentorService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza mentor' })
  @ApiParam({ name: 'id', type: Number })
  @ApiOkResponse({ type: MentorEntity })
  @ApiNotFoundResponse()
  @ApiConflictResponse()
  update(@Param('id', ParseIntPipe) id: number, @Body() updateMentorDto: UpdateMentorDto) {
    return this.mentorService.update(id, updateMentorDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a especialização de mentor' })
  @ApiParam({ name: 'id', type: Number })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.mentorService.delete(id);
  }
}
