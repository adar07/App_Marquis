import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionController } from './transaction.controller';
import { TransactionService } from './transaction.service';
import { Transaction } from '../caisse/entities/transaction.entity';
import { LigneTransaction } from '../caisse/entities/ligne-transaction.entity';
import { Produit } from '../stock/entities/produit.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transaction, LigneTransaction, Produit]),
  ],
  controllers: [TransactionController],
  providers: [TransactionService],
  exports: [TransactionService],
})
export class TransactionModule {}
