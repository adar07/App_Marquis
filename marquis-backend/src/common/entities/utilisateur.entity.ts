import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { SessionCaisse } from '../../caisse/entities/session-caisse.entity';
import { Transaction } from '../../caisse/entities/transaction.entity';
import { MouvementStock } from '../../stock/entities/mouvement-stock.entity';

export enum Role {
  ADMIN = 'admin',
  MANAGER = 'manager',
  CAISSIER = 'caissier',
}

@Entity('utilisateurs')
export class Utilisateur {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  nom: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, name: 'mot_de_passe_hash' })
  motDePasseHash: string;

  @Column({ type: 'enum', enum: Role, default: Role.CAISSIER })
  role: Role;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telephone?: string;

  @Column({ type: 'boolean', default: true })
  actif: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => SessionCaisse, (session) => session.caissier)
  sessions: SessionCaisse[];

  @OneToMany(() => Transaction, (transaction) => transaction.caissier)
  transactions: Transaction[];

  @OneToMany(() => MouvementStock, (mouvement) => mouvement.utilisateur)
  mouvementsStock: MouvementStock[];
}
