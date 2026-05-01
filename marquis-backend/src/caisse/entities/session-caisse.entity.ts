import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { Utilisateur } from '../../common/entities/utilisateur.entity';
import { Transaction } from './transaction.entity';

export enum StatutSession {
  OUVERTE = 'ouverte',
  CLOTUREE = 'cloturee',
  ANNULEE = 'annulee',
}

@Entity('sessions_caisse')
export class SessionCaisse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'caisse_id' })
  caisseId: string;

  @ManyToOne(() => Utilisateur)
  caissier: Utilisateur;

  @Column({ type: 'uuid', name: 'caissier_id' })
  caissierId: string;

  @CreateDateColumn({ name: 'ouverture_at', type: 'timestamp' })
  ouvertureAt: Date;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'fond_ouverture' })
  fondOuverture: number;

  @Column({ type: 'timestamp', name: 'cloture_at', nullable: true })
  clotureAt?: Date;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'fond_theorique', nullable: true })
  fondTheorique?: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'fond_reel', nullable: true })
  fondReel?: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  ecart?: number;

  @Column({ type: 'enum', enum: StatutSession, default: StatutSession.OUVERTE })
  statut: StatutSession;

  @Column({ type: 'text', name: 'commentaire_cloture', nullable: true })
  commentaireCloture?: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'total_especes', default: 0 })
  totalEspeces: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'total_carte', default: 0 })
  totalCarte: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'total_mobile', default: 0 })
  totalMobile: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'total_cheques', default: 0 })
  totalCheques: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'total_remboursements', default: 0 })
  totalRemboursements: number;

  @OneToMany(() => Transaction, (transaction) => transaction.session)
  transactions: Transaction[];
}
