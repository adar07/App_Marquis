import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';

@Controller('api/dashboard')
@UseGuards(AuthGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('synthese')
  async getSynthese(@Query('date') date?: string) {
    return this.dashboardService.getSynthese(date);
  }

  @Get('ventes')
  async getVentes(
    @Query('start') startDate?: string,
    @Query('end') endDate?: string,
    @Query('period') period: 'jour' | 'semaine' | 'mois' = 'jour',
  ) {
    return this.dashboardService.getVentes(startDate, endDate, period);
  }

  @Get('stock')
  async getStock() {
    return this.dashboardService.getStock();
  }

  @Get('top-produits')
  async getTopProduits(@Query('limit') limit?: number) {
    return this.dashboardService.getTopProduits(limit ? +limit : 10);
  }

  @Get('ca-par-mode')
  async getCAParMode(@Query('start') startDate?: string, @Query('end') endDate?: string) {
    return this.dashboardService.getCAParMode(startDate, endDate);
  }

  @Get('transactions-recentes')
  async getTransactionsRecentes(@Query('limit') limit?: number) {
    return this.dashboardService.getTransactionsRecentes(limit ? +limit : 10);
  }
}
