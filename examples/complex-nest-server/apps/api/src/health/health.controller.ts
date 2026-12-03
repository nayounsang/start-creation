import { Controller, Get } from '@nestjs/common';
import { healthResponseSchema } from '@reference/contracts';
import { Public } from '../auth/public.decorator.js';

@Controller('health')
export class HealthController {
  @Public()
  @Get()
  getHealth() {
    return healthResponseSchema.parse({ status: 'ok' });
  }
}
