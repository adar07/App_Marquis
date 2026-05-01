import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SessionCaisse } from './entities/session-caisse.entity';
import { Transaction } from './entities/transaction.entity';
import { CloturerSessionDto } from './dto/session.dto';

@Injectable()
export class CaisseService {
  constructor(
    @InjectRepository(SessionCaisse)
    private sessionRepo: Repository<SessionCaisse>,
    @InjectRepository(Transaction)
    private transactionRepo: Repository<Transaction>,
  ) {}

  async ouvrirSession(
    caisseId: string,
    caissierId: string,
    fondOuverture: number,
  ) {
    const session = this.sessionRepo.create({
      caisseId,
      caissierId,
      fondOuverture,
      statut: 'ouverte',
      totalEspeces: 0,
      totalCarte: 0,
      totalMobile: 0,
      totalCheques: 0,
      totalRemboursements: 0,
    });

    return this.sessionRepo.save(session);
  }

  async cloturerSession(sessionId: string, dto: CloturerSessionDto) {
    const session = await this.sessionRepo.findOne({ where: { id: sessionId } });

    if (!session) {
      throw new NotFoundException('Session non trouvée');
    }

    // Calculer le fond théorique
    const transactions = await this.transactionRepo.find({
      where: { sessionId },
    });

    const totalVentes = transactions
      .filter((t) => t.type === 'vente' && !t.annulee)
      .reduce((sum, t) => sum + t.montantTotal, 0);

    const totalRemboursements = transactions
      .filter((t) => t.type === 'remboursement' && !t.annulee)
      .reduce((sum, t) => sum + t.montantTotal, 0);

    const fondTheorique = session.fondOuverture + totalVentes - totalRemboursements;

    session.clotureAt = new Date();
    session.fondTheorique = fondTheorique;
    session.fondReel = dto.fond_reel;
    session.ecart = dto.fond_reel - fondTheorique;
    session.statut = 'cloturee';
    session.commentaireCloture = dto.commentaire_cloture;
    session.totalEspeces = dto.total_especes || 0;
    session.totalCarte = dto.total_carte || 0;
    session.totalMobile = dto.total_mobile || 0;
    session.totalCheques = dto.total_cheques || 0;
    session.totalRemboursements = dto.total_remboursements || 0;

    return this.sessionRepo.save(session);
  }

  async getSessionsActives(caissierId?: string) {
    const where: any = { statut: 'ouverte' };
    if (caissierId) {
      where.caissierId = caissierId;
    }

    return this.sessionRepo.find({
      where,
      relations: ['caissier'],
      order: { ouvertureAt: 'DESC' },
    });
  }

  async getRapport(sessionId: string) {
    const session = await this.sessionRepo.findOne({
      where: { id: sessionId },
      relations: ['transactions', 'caissier'],
    });

    if (!session) {
      throw new NotFoundException('Session non trouvée');
    }

    const transactions = await this.transactionRepo.find({
      where: { sessionId },
      relations: ['lignes'],
    });

    return {
      session,
      transactions,
      totalVentes: transactions
        .filter((t) => t.type === 'vente' && !t.annulee)
        .reduce((sum, t) => sum + t.montantTotal, 0),
      nbTransactions: transactions.filter((t) => !t.annulee).length,
    };
  }

  async getAllSessions(filters: any) {
    const { date_debut, date_fin, statut } = filters;
    const where: any = {};

    if (statut) {
      where.statut = statut;
    }

    if (date_debut || date_fin) {
      where.ouvertureAt = {};
      if (date_debut) {
        where.ouvertureAt.gte = new Date(date_debut);
      }
      if (date_fin) {
        where.ouvertureAt.lte = new Date(date_fin);
      }
    }

    return this.sessionRepo.find({
      where,
      relations: ['caissier'],
      order: { ouvertureAt: 'DESC' },
    });
  }

  async getSessionById(id: string) {
    const session = await this.sessionRepo.findOne({
      where: { id },
      relations: ['transactions', 'caissier'],
    });

    if (!session) {
      throw new NotFoundException('Session non trouvée');
    }

    return session;
  }
}
