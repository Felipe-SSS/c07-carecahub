import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service.js';

@ApiTags('Health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Verifica a disponibilidade da API' })
  @ApiOkResponse({
    description: 'Status atual da API',
    content: {
      'text/html': {
        schema: { type: 'string', example: JSON.stringify({ status: 'ok' }) },
      },
    },
  })
  getHealth(): string {
    return this.appService.getHealth();
  }
}
