import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import { Transaction } from '../transaction/entities/transaction.entity';
import { LigneTransaction } from '../transaction/entities/ligne-transaction.entity';
import { Produit } from '../stock/entities/produit.entity';
import { SessionCaisse } from '../caisse/entities/session-caisse.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepo: Repository<Transaction>,
    @InjectRepository(LigneTransaction)
    private readonly ligneRepo: Repository<LigneTransaction>,
    @InjectRepository(Produit)
    private readonly produitRepo: Repository<Produit>,
    @InjectRepository(SessionCaisse)
    private readonly sessionRepo: Repository<SessionCaisse>,
  ) {}

  async getSynthese(date?: string) {
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    const transactions = await this.transactionRepo
      .createQueryBuilder('t')
      .where('t.annulee = :annulee', { annulee: false })
      .andWhere('t.createdAt BETWEEN :start AND :end', {
        start: startOfDay,
        end: endOfDay,
      })
      .getMany();

    const caTotal = transactions.reduce((sum, t) => sum + parseFloat(t.montantTotal as any), 0);
    const caEspeces = transactions
      .filter(t => t.modePaiement === 'especes')
      .reduce((sum, t) => sum + parseFloat(t.montantTotal as any), 0);
    const caCarte = transactions
      .filter(t => t.modePaiement === 'carte')
      .reduce((sum, t) => sum + parseFloat(t.montantTotal as any), 0);
    const caMobile = transactions
      .filter(t => t.modePaiement === 'mobile_money')
      .reduce((sum, t) => sum + parseFloat(t.montantTotal as any), 0);

    const panierMoyen = transactions.length > 0 ? caTotal / transactions.length : 0;

    // Calcul des écarts de caisse
    const sessions = await this.sessionRepo.find({
      where: {
        ouvertureAt: Brackets(qb => {
          qb.where('ouvertureAt >= :start', { start: startOfDay })
            .andWhere('ouvertureAt <= :end', { end: endOfDay });
        }),
      },
    });

    const ecarts = sessions
      .filter(s => s.ecart !== null && Math.abs(parseFloat(s.ecart as any)) > 0)
      .map(s => ({
        session: s.id,
        ecart: parseFloat(s.ecart as any),
      }));

    return {
      date: startOfDay,
      caTotal,
      caEspeces,
      caCarte,
      caMobile,
      nbTransactions: transactions.length,
      panierMoyen,
      ecarts: {
        total: ecarts.length,
        details: ecarts,
      },
    };
  }

  async getVentes(startDate?: string, endDate?: string, period: 'jour' | 'semaine' | 'mois' = 'jour') {
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    const query = this.transactionRepo
      .createQueryBuilder('t')
      .select('DATE(t.createdAt)', 'date')
      .addSelect('COUNT(*)', 'nbTransactions')
      .addSelect('SUM(t.montantTotal)', 'caTotal')
      .addSelect(`SUM(CASE WHEN t.modePaiement = 'especes' THEN t.montantTotal ELSE 0 END)`, 'caEspeces')
      .addSelect(`SUM(CASE WHEN t.modePaiement = 'carte' THEN t.montantTotal ELSE 0 END)`, 'caCarte')
      .addSelect(`SUM(CASE WHEN t.modePaiement = 'mobile_money' THEN t.montantTotal ELSE 0 END)`, 'caMobile')
      .where('t.annulee = :annulee', { annulee: false })
      .andWhere('t.createdAt BETWEEN :start AND :end', { start, end })
      .groupBy('DATE(t.createdAt)')
      .orderBy('DATE(t.createdAt)', 'ASC');

    const results = await query.getRawMany();

    return results.map(r => ({
      date: r.date,
      nbTransactions: parseInt(r.nbtransactions, 10),
      caTotal: parseFloat(r.catotal) || 0,
      caEspeces: parseFloat(r.caespeces) || 0,
      caCarte: parseFloat(r.cacarte) || 0,
      caMobile: parseFloat(r.camobile) || 0,
    }));
  }

  async getStock() {
    const produits = await this.produitRepo.find({
      relations: ['categorie'],
      where: { actif: true },
      order: { stockActuel: 'ASC' },
    });

    const enRupture = produits.filter(p => p.stockActuel === 0);
    const stockBas = produits.filter(p => p.stockActuel > 0 && p.stockActuel <= p.stockMin);
    const surstock = produits.filter(p => p.stockActuel > p.stockMax);

    return {
      totalProduits: produits.length,
      enRupture: enRupture.map(p => ({
        id: p.id,
        nom: p.nom,
        codeSku: p.codeSku,
        stockActuel: p.stockActuel,
      })),
      stockBas: stockBas.map(p => ({
        id: p.id,
        nom: p.nom,
        codeSku: p.codeSku,
        stockActuel: p.stockActuel,
        stockMin: p.stockMin,
      })),
      surstock: surstock.map(p => ({
        id: p.id,
        nom: p.nom,
        codeSku: p.codeSku,
        stockActuel: p.stockActuel,
        stockMax: p.stockMax,
      })),
    };
  }

  async getTopProduits(limit: number = 10) {
    const query = this.ligneRepo
      .createQueryBuilder('l')
      .select('l.produitId', 'produitId')
      .addSelect('p.nom', 'nom')
      .addSelect('p.codeSku', 'codeSku')
      .addSelect('SUM(l.quantite)', 'quantiteVendue')
      .addSelect('SUM(l.totalLigne)', 'caGenere')
      .innerJoin('l.produit', 'p')
      .innerJoin('l.transaction', 't')
      .where('t.annulee = :annulee', { annulee: false })
      .groupBy('l.produitId')
      .addGroupBy('p.nom')
      .addGroupBy('p.codeSku')
      .orderBy('"quantiteVendue"', 'DESC')
      .limit(limit);

    const results = await query.getRawMany();

    return results.map(r => ({
      produitId: r.produitId,
      nom: r.nom,
      codeSku: r.codeSku,
      quantiteVendue: parseInt(r.quantitevendue, 10),
      caGenere: parseFloat(r.cagenere) || 0,
    }));
  }

  async getCAParMode(startDate?: string, endDate?: string) {
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const end = endDate ? new Date(endDate) : new Date();

    const query = this.transactionRepo
      .createQueryBuilder('t')
      .select('t.modePaiement', 'modePaiement')
      .addSelect('SUM(t.montantTotal)', 'caTotal')
      .addSelect('COUNT(*)', 'nbTransactions')
      .where('t.annulee = :annulee', { annulee: false })
      .andWhere('t.createdAt BETWEEN :start AND :end', { start, end })
      .groupBy('t.modePaiement');

    const results = await query.getRawMany();

    const total = results.reduce((sum, r) => sum + parseFloat(r.catotal), 0);

    return results.map(r => ({
      mode: r.modepaiement,
      caTotal: parseFloat(r.catotal) || 0,
      nbTransactions: parseInt(r.nbtransactions, 10),
      pourcentage: total > 0 ? ((parseFloat(r.catotal) / total) * 100).toFixed(2) : 0,
    }));
  }

  async getTransactionsRecentes(limit: number = 10) {
    const transactions = await this.transactionRepo.find({
      relations: ['caissier'],
      where: { annulee: false },
      order: { createdAt: 'DESC' },
      take: limit,
    });

    return transactions.map(t => ({
      id: t.id,
      numeroTicket: t.numeroTicket,
      montantTotal: t.montantTotal,
      modePaiement: t.modePaiement,
      caissier: t.caissier?.nom,
      createdAt: t.createdAt,
    }));
  }
}
