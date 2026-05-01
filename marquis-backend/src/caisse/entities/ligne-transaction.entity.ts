import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
} from 'typeorm';
import { Transaction } from './transaction.entity';

@Entity('lignes_transaction')
export class LigneTransaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Transaction, (transaction) => transaction.lignes)
  transaction: Transaction;

  @Column({ type: 'uuid', name: 'transaction_id' })
  transactionId: string;

  @Column({ type: 'uuid', name: 'produit_id' })
  produitId: string;

  @Column({ type: 'int' })
  quantite: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'prix_unitaire' })
  prixUnitaire: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'remise_ligne', default: 0 })
  remiseLigne: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'total_ligne' })
  totalLigne: number;
}
