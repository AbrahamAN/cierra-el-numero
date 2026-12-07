import { Controller, Get, Inject } from '@nestjs/common';
import { MarketService } from './market.service.js';

@Controller('market')
export class MarketController {
  constructor(@Inject(MarketService) private readonly market: MarketService) {}

  @Get()
  get() {
    return this.market.get();
  }
}
