import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Entities Stock
import { Categorie } from './entities/categorie.entity';
import { Produit } from './entities/produit.entity';
import { MouvementStock } from './entities/mouvement-stock.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Categorie, Produit, MouvementStock]),
  ],
  exports: [TypeOrmModule],
})
export class StockEntitiesModule {}
