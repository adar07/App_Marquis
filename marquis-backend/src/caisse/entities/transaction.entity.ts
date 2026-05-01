import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { SessionCaisse } from './session-caisse.entity';
import { Utilisateur } from '../../common/entities/utilisateur.entity';
import { LigneTransaction } from './ligne-transaction.entity';

export enum TypeTransaction {
  VENTE = 'vente',
  REMBOURSEMENT = 'remboursement',
  RETRAIT = 'retrait',
  DEPOT = 'depot',
}

export enum ModePaiement {
  ESPECES = 'especes',
  CARTE = 'carte',
  MOBILE_MONEY = 'mobile_money',
  CHEQUE = 'cheque',
  MIXTE = 'mixte',
}

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => SessionCaisse, (session) => session.transactions)
  session: SessionCaisse;

  @Column({ type: 'uuid', name: 'session_id' })
  sessionId: string;

  @ManyToOne(() => Utilisateur)
  caissier: Utilisateur;

  @Column({ type: 'uuid', name: 'caissier_id' })
  caissierId: string;

  @Column({ type: 'enum', enum: TypeTransaction })
  type: TypeTransaction;

  @Column({ type: 'varchar', length: 20, name: 'numero_ticket', unique: true })
  numeroTicket: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'montant_total' })
  montantTotal: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'montant_ht', nullable: true })
  montantHt?: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'tva_total', nullable: true })
  tvaTotal?: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  remise: number;

  @Column({ type: 'enum', enum: ModePaiement, name: 'mode_paiement' })
  modePaiement: ModePaiement;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @Column({ type: 'boolean', default: false, name: 'annulee' })
  annulee: boolean;

  @Column({ type: 'text', name: 'raison_annulation', nullable: true })
  raisonAnnulation?: string;

  @OneToMany(() => LigneTransaction, (ligne) => ligne.transaction)
  lignes: LigneTransaction[];
}
