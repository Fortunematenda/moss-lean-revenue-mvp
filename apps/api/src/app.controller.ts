import { Controller, Get } from '@nestjs/common';
import { apiResponse } from './shared/api-response';

@Controller()
export class AppController {
  @Get('health')
  health() {
    return apiResponse({ status: 'ok', service: 'MOSS API' });
  }
}
