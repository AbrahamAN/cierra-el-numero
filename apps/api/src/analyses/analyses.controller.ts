import { inputsSchema } from '@cierra/domain';
import { BadRequestException, Body, Controller, Get, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AnalysesService } from './analyses.service.js';

export const SAVES_PER_MINUTE = 10;

@Controller('analyses')
export class AnalysesController {
  constructor(@Inject(AnalysesService) private readonly analyses: AnalysesService) {}

  @Post()
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: SAVES_PER_MINUTE, ttl: 60_000 } })
  create(@Body() body: unknown) {
    const parsed = inputsSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`));
    }
    return this.analyses.create(parsed.data);
  }

  @Get(':id')
  find(@Param('id') id: string) {
    return this.analyses.find(id);
  }
}
