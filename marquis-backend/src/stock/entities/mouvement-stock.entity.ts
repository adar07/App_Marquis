import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
} from 'typeorm';
import { Produit } from './produit.entity';
import { Utilisateur } from '../../common/entities/utilisateur.entity';

export enum TypeMouvement {
  ENTREE = 'entree',
  SORTIE = 'sortie',
  AJUSTEMENT = 'ajustement',
  INVENTAIRE = 'inventaire',
}

@Entity('mouvements_stock')
export class MouvementStock {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Produit, (produit) => produit.mouvements)
  produit: Produit;

  @Column({ type: 'uuid', name: 'produit_id' })
  produitId: string;

  @Column({ type: 'enum', enum: TypeMouvement, name: 'type_mouvement' })
  typeMouvement: TypeMouvement;

  @Column({ type: 'int' })
  quantite: number;

  @Column({ type: 'int', name: 'stock_avant' })
  stockAvant: number;

  @Column({ type: 'int', name: 'stock_apres' })
  stockApres: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  reference?: string;

  @Column({ type: 'text', nullable: true })
  motif?: string;

  @ManyToOne(() => Utilisateur)
  utilisateur: Utilisateur;

  @Column({ type: 'uuid', name: 'utilisateur_id', nullable: true })
  utilisateurId?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
