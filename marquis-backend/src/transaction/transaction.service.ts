import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../caisse/entities/transaction.entity';
import { LigneTransaction } from '../caisse/entities/ligne-transaction.entity';
import { Produit } from '../stock/entities/produit.entity';
import { CreateTransactionDto } from './dto/transaction.dto';

@Injectable()
export class TransactionService {
  constructor(
    @InjectRepository(Transaction)
    private transactionRepo: Repository<Transaction>,
    @InjectRepository(LigneTransaction)
    private ligneRepo: Repository<LigneTransaction>,
    @InjectRepository(Produit)
    private produitRepo: Repository<Produit>,
  ) {}

  async create(dto: CreateTransactionDto, caissierId: string) {
    // Créer la transaction
    const transaction = this.transactionRepo.create({
      sessionId: dto.session_id,
      caissierId,
      type: dto.type,
      montantTotal: dto.montant_total,
      montantHt: dto.montant_ht,
      tvaTotal: dto.tva_total,
      remise: dto.remise || 0,
      modePaiement: dto.mode_paiement,
      numeroTicket: `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
    });

    const savedTransaction = await this.transactionRepo.save(transaction);

    // Créer les lignes de transaction
    if (dto.lignes && dto.lignes.length > 0) {
      const lignes = dto.lignes.map((ligne) =>
        this.ligneRepo.create({
          transactionId: savedTransaction.id,
          produitId: ligne.produit_id,
          quantite: ligne.quantite,
          prixUnitaire: ligne.prix_unitaire,
          remiseLigne: ligne.remise_ligne || 0,
          totalLigne:
            ligne.prix_unitaire * ligne.quantite - (ligne.remise_ligne || 0),
        }),
      );

      await this.ligneRepo.save(lignes);

      // Mettre à jour le stock pour chaque produit
      for (const ligne of dto.lignes) {
        const produit = await this.produitRepo.findOne({
          where: { id: ligne.produit_id },
        });

        if (produit && produit.gestionStock) {
          produit.stockActuel -= ligne.quantite;
          await this.produitRepo.save(produit);
        }
      }
    }

    return this.transactionRepo.findOne({
      where: { id: savedTransaction.id },
      relations: ['lignes'],
    });
  }

  async annuler(transactionId: string, raison: string) {
    const transaction = await this.transactionRepo.findOne({
      where: { id: transactionId },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction non trouvée');
    }

    transaction.annulee = true;
    transaction.raisonAnnulation = raison;
    return this.transactionRepo.save(transaction);
  }

  async getAll(filters: any) {
    const { session_id, date_debut, date_fin, type, mode_paiement } = filters;
    const where: any = {};

    if (session_id) {
      where.sessionId = session_id;
    }
    if (type) {
      where.type = type;
    }
    if (mode_paiement) {
      where.modePaiement = mode_paiement;
    }
    if (date_debut || date_fin) {
      where.createdAt = {};
      if (date_debut) {
        where.createdAt.gte = new Date(date_debut);
      }
      if (date_fin) {
        where.createdAt.lte = new Date(date_fin);
      }
    }

    return this.transactionRepo.find({
      where,
      relations: ['lignes', 'caissier'],
      order: { createdAt: 'DESC' },
    });
  }

  async getById(id: string) {
    const transaction = await this.transactionRepo.findOne({
      where: { id },
      relations: ['lignes', 'caissier', 'session'],
    });

    if (!transaction) {
      throw new NotFoundException('Transaction non trouvée');
    }

    return transaction;
  }

  async getTicket(id: string) {
    const transaction = await this.getById(id);
    return {
      ...transaction,
      ticket: {
        numero: transaction.numeroTicket,
        date: transaction.createdAt,
        caissier: transaction.caissier?.nom,
        lignes: transaction.lignes,
        total: transaction.montantTotal,
      },
    };
  }
}
