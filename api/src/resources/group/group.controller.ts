import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { GroupService } from './group.service.js';
import { CreateGroupDto } from './dto/create-group.dto.js';
import { UpdateGroupDto } from './dto/update-group.dto.js';
import {
  ApiScaffoldController,
  ApiScaffoldCreate,
  ApiScaffoldDelete,
  ApiScaffoldFindAll,
  ApiScaffoldFindOne,
  ApiScaffoldUpdate,
} from '../../utils/swagger/scaffold.decorators.js';

@ApiScaffoldController('Group', CreateGroupDto, UpdateGroupDto)
@Controller('group')
export class GroupController {
  constructor(private readonly groupService: GroupService) {}

  @Post()
  @ApiScaffoldCreate(CreateGroupDto)
  create(@Body() createGroupDto: CreateGroupDto) {
    return this.groupService.create(createGroupDto);
  }

  @Get()
  @ApiScaffoldFindAll()
  findAll() {
    return this.groupService.findAll();
  }

  @Get(':id')
  @ApiScaffoldFindOne()
  findOne(@Param('id') id: string) {
    return this.groupService.findOne(+id);
  }

  @Patch(':id')
  @ApiScaffoldUpdate(UpdateGroupDto)
  update(@Param('id') id: string, @Body() updateGroupDto: UpdateGroupDto) {
    return this.groupService.update(+id, updateGroupDto);
  }

  @Delete(':id')
  @ApiScaffoldDelete()
  delete(@Param('id') id: string) {
    return this.groupService.delete(+id);
  }
}
