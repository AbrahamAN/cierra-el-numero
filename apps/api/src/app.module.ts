import { Module } from '@nestjs/common';
import { AnalysesController } from './analyses/analyses.controller.js';
import { AnalysesService } from './analyses/analyses.service.js';
import { RateLimitGuard } from './analyses/rate-limit.guard.js';
import { repositoryProvider } from './analyses/repository.provider.js';
import { CLOCK } from './clock.js';
import { BcraSource } from './market/bcra.source.js';
import { MARKET_DATA_SOURCE } from './market/market-data-source.js';
import { MarketController } from './market/market.controller.js';
import { MarketService } from './market/market.service.js';

@Module({
  controllers: [MarketController, AnalysesController],
  providers: [
    MarketService,
    AnalysesService,
    repositoryProvider,
    RateLimitGuard,
    { provide: MARKET_DATA_SOURCE, useClass: BcraSource },
    { provide: CLOCK, useValue: Date.now },
  ],
})
export class AppModule {}
