import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Transaction } from '../transaction/entities/transaction.entity';
import { LigneTransaction } from '../transaction/entities/ligne-transaction.entity';
import { Produit } from '../stock/entities/produit.entity';
import { SessionCaisse } from '../caisse/entities/session-caisse.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transaction, LigneTransaction, Produit, SessionCaisse]),
    AuthModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
