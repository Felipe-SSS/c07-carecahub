import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { TicketService } from './ticket.service.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import {
  ApiScaffoldController,
  ApiScaffoldCreate,
  ApiScaffoldDelete,
  ApiScaffoldFindAll,
  ApiScaffoldFindOne,
  ApiScaffoldUpdate,
} from '../../utils/swagger/scaffold.decorators.js';

@ApiScaffoldController('Ticket', CreateTicketDto, UpdateTicketDto)
@Controller('ticket')
export class TicketController {
  constructor(private readonly ticketService: TicketService) {}

  @Post()
  @ApiScaffoldCreate(CreateTicketDto)
  create(@Body() createTicketDto: CreateTicketDto) {
    return this.ticketService.create(createTicketDto);
  }

  @Get()
  @ApiScaffoldFindAll()
  findAll() {
    return this.ticketService.findAll();
  }

  @Get(':id')
  @ApiScaffoldFindOne()
  findOne(@Param('id') id: string) {
    return this.ticketService.findOne(+id);
  }

  @Patch(':id')
  @ApiScaffoldUpdate(UpdateTicketDto)
  update(@Param('id') id: string, @Body() updateTicketDto: UpdateTicketDto) {
    return this.ticketService.update(+id, updateTicketDto);
  }

  @Delete(':id')
  @ApiScaffoldDelete()
  delete(@Param('id') id: string) {
    return this.ticketService.delete(+id);
  }
}
