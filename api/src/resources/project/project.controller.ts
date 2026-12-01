import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ProjectService } from './project.service.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';
import {
  ApiScaffoldController,
  ApiScaffoldCreate,
  ApiScaffoldDelete,
  ApiScaffoldFindAll,
  ApiScaffoldFindOne,
  ApiScaffoldUpdate,
} from '../../utils/swagger/scaffold.decorators.js';

@ApiScaffoldController('Project', CreateProjectDto, UpdateProjectDto)
@Controller('project')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  @ApiScaffoldCreate(CreateProjectDto)
  create(@Body() createProjectDto: CreateProjectDto) {
    return this.projectService.create(createProjectDto);
  }

  @Get()
  @ApiScaffoldFindAll()
  findAll() {
    return this.projectService.findAll();
  }

  @Get(':id')
  @ApiScaffoldFindOne()
  findOne(@Param('id') id: string) {
    return this.projectService.findOne(+id);
  }

  @Patch(':id')
  @ApiScaffoldUpdate(UpdateProjectDto)
  update(@Param('id') id: string, @Body() updateProjectDto: UpdateProjectDto) {
    return this.projectService.update(+id, updateProjectDto);
  }

  @Delete(':id')
  @ApiScaffoldDelete()
  delete(@Param('id') id: string) {
    return this.projectService.delete(+id);
  }
}
