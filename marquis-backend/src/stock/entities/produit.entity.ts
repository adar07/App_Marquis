import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { Categorie } from './categorie.entity';
import { MouvementStock } from './mouvement-stock.entity';

@Entity('produits')
export class Produit {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 50, name: 'code_sku', unique: true })
  codeSku: string;

  @Column({ type: 'varchar', length: 200 })
  nom: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @ManyToOne(() => Categorie)
  categorie: Categorie;

  @Column({ type: 'uuid', name: 'categorie_id', nullable: true })
  categorieId?: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'prix_achat', nullable: true })
  prixAchat?: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'prix_vente' })
  prixVente: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'prix_promo', nullable: true })
  prixPromo?: number;

  @Column({ type: 'int', name: 'stock_actuel', default: 0 })
  stockActuel: number;

  @Column({ type: 'int', name: 'stock_min', default: 5 })
  stockMin: number;

  @Column({ type: 'int', name: 'stock_max', default: 100 })
  stockMax: number;

  @Column({ type: 'varchar', length: 20, default: 'unité' })
  unite: string;

  @Column({ type: 'boolean', name: 'gestion_stock', default: true })
  gestionStock: boolean;

  @Column({ type: 'boolean', default: true })
  actif: boolean;

  @Column({ type: 'varchar', length: 255, name: 'image_url', nullable: true })
  imageUrl?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp' })
  updatedAt: Date;

  @OneToMany(() => MouvementStock, (mouvement) => mouvement.produit)
  mouvements: MouvementStock[];
}
