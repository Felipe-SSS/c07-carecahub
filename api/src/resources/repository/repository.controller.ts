import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { RepositoryService } from './repository.service.js';
import { CreateRepositoryDto } from './dto/create-repository.dto.js';
import { UpdateRepositoryDto } from './dto/update-repository.dto.js';
import {
  ApiScaffoldController,
  ApiScaffoldCreate,
  ApiScaffoldDelete,
  ApiScaffoldFindAll,
  ApiScaffoldFindOne,
  ApiScaffoldUpdate,
} from '../../utils/swagger/scaffold.decorators.js';

@ApiScaffoldController('Repository', CreateRepositoryDto, UpdateRepositoryDto)
@Controller('repository')
export class RepositoryController {
  constructor(private readonly repositoryService: RepositoryService) {}

  @Post()
  @ApiScaffoldCreate(CreateRepositoryDto)
  create(@Body() createRepositoryDto: CreateRepositoryDto) {
    return this.repositoryService.create(createRepositoryDto);
  }

  @Get()
  @ApiScaffoldFindAll()
  findAll() {
    return this.repositoryService.findAll();
  }

  @Get(':id')
  @ApiScaffoldFindOne()
  findOne(@Param('id') id: string) {
    return this.repositoryService.findOne(+id);
  }

  @Patch(':id')
  @ApiScaffoldUpdate(UpdateRepositoryDto)
  update(
    @Param('id') id: string,
    @Body() updateRepositoryDto: UpdateRepositoryDto,
  ) {
    return this.repositoryService.update(+id, updateRepositoryDto);
  }

  @Delete(':id')
  @ApiScaffoldDelete()
  delete(@Param('id') id: string) {
    return this.repositoryService.delete(+id);
  }
}
