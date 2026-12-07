import { inputsSchema } from '@cierra/domain';
import { BadRequestException, Body, Controller, Get, Inject, Param, Post, UseGuards } from '@nestjs/common';
import { AnalysesService } from './analyses.service.js';
import { RateLimitGuard } from './rate-limit.guard.js';

@Controller('analyses')
export class AnalysesController {
  constructor(@Inject(AnalysesService) private readonly analyses: AnalysesService) {}

  @Post()
  @UseGuards(RateLimitGuard)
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
