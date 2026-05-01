import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { CaisseModule } from './caisse/caisse-entities.module';
import { TransactionModule } from './transaction/transaction.module';
import { StockModule } from './stock/stock.module';
import { DashboardModule } from './dashboard/dashboard.module';

// Entities
import { Utilisateur } from './common/entities/utilisateur.entity';
import { Caisse } from './caisse/entities/caisse.entity';
import { SessionCaisse } from './caisse/entities/session-caisse.entity';
import { Transaction } from './caisse/entities/transaction.entity';
import { LigneTransaction } from './caisse/entities/ligne-transaction.entity';
import { Categorie } from './stock/entities/categorie.entity';
import { Produit } from './stock/entities/produit.entity';
import { MouvementStock } from './stock/entities/mouvement-stock.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get('DB_USER', 'postgres'),
        password: configService.get('DB_PASSWORD', 'postgres'),
        database: configService.get('DB_NAME', 'marquis_db'),
        entities: [
          Utilisateur,
          Caisse,
          SessionCaisse,
          Transaction,
          LigneTransaction,
          Categorie,
          Produit,
          MouvementStock,
        ],
        synchronize: configService.get('NODE_ENV') !== 'production',
        logging: configService.get('NODE_ENV') !== 'production',
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    CaisseModule,
    TransactionModule,
    StockModule,
    DashboardModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
