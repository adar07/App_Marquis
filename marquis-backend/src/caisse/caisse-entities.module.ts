import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CaisseController } from './caisse.controller';
import { CaisseService } from './caisse.service';

// Entities Caisse
import { Caisse } from './entities/caisse.entity';
import { SessionCaisse } from './entities/session-caisse.entity';
import { Transaction } from './entities/transaction.entity';
import { LigneTransaction } from './entities/ligne-transaction.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Caisse,
      SessionCaisse,
      Transaction,
      LigneTransaction,
    ]),
  ],
  controllers: [CaisseController],
  providers: [CaisseService],
  exports: [CaisseService, TypeOrmModule],
})
export class CaisseModule {}
