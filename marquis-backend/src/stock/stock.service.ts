import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Produit } from './entities/produit.entity';
import { Categorie } from './entities/categorie.entity';
import { MouvementStock } from './entities/mouvement-stock.entity';
import { CreateProduitDto, UpdateProduitDto } from './dto/produit.dto';
import { CreateMouvementStockDto, TypeMouvement } from './dto/mouvement-stock.dto';

interface FindAllOptions {
  categorieId?: string;
  search?: string;
  limit?: number;
  page?: number;
}

@Injectable()
export class StockService {
  constructor(
    @InjectRepository(Produit)
    private readonly produitRepo: Repository<Produit>,
    @InjectRepository(Categorie)
    private readonly categorieRepo: Repository<Categorie>,
    @InjectRepository(MouvementStock)
    private readonly mouvementRepo: Repository<MouvementStock>,
  ) {}

  async findAll(options: FindAllOptions = {}) {
    const { categorieId, search, limit = 50, page = 1 } = options;
    const where: any = { actif: true };

    if (categorieId) {
      where.categorieId = categorieId;
    }

    if (search) {
      where.nom = Like(`%${search}%`);
    }

    const [items, total] = await this.produitRepo.findAndCount({
      where,
      relations: ['categorie'],
      skip: (page - 1) * limit,
      take: limit,
      order: { nom: 'ASC' },
    });

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Produit> {
    const produit = await this.produitRepo.findOne({
      where: { id },
      relations: ['categorie', 'mouvements'],
    });

    if (!produit) {
      throw new NotFoundException(`Produit avec ID ${id} non trouvé`);
    }

    return produit;
  }

  async create(dto: CreateProduitDto): Promise<Produit> {
    const existing = await this.produitRepo.findOne({
      where: { codeSku: dto.codeSku },
    });

    if (existing) {
      throw new BadRequestException('Un produit avec ce code SKU existe déjà');
    }

    const produit = this.produitRepo.create(dto);
    return this.produitRepo.save(produit);
  }

  async update(id: string, dto: UpdateProduitDto): Promise<Produit> {
    const produit = await this.findOne(id);
    
    Object.assign(produit, dto);
    return this.produitRepo.save(produit);
  }

  async remove(id: string): Promise<void> {
    const produit = await this.findOne(id);
    produit.actif = false;
    await this.produitRepo.save(produit);
  }

  async createMouvement(dto: CreateMouvementStockDto, userId: string): Promise<MouvementStock> {
    const produit = await this.findOne(dto.produitId);
    const stockAvant = produit.stockActuel;
    
    let stockApres: number;
    let quantiteReelle: number;

    switch (dto.typeMouvement) {
      case TypeMouvement.ENTREE:
        quantiteReelle = dto.quantite;
        stockApres = stockAvant + quantiteReelle;
        break;
      case TypeMouvement.SORTIE:
        quantiteReelle = -dto.quantite;
        if (stockAvant < dto.quantite) {
          throw new BadRequestException('Stock insuffisant pour cette sortie');
        }
        stockApres = stockAvant - dto.quantite;
        break;
      case TypeMouvement.AJUSTEMENT:
      case TypeMouvement.INVENTAIRE:
        quantiteReelle = dto.quantite - stockAvant;
        stockApres = dto.quantite;
        break;
      default:
        throw new BadRequestException('Type de mouvement invalide');
    }

    produit.stockActuel = stockApres;
    await this.produitRepo.save(produit);

    const mouvement = this.mouvementRepo.create({
      produitId: dto.produitId,
      typeMouvement: dto.typeMouvement,
      quantite: quantiteReelle,
      stockAvant,
      stockApres,
      reference: dto.reference,
      motif: dto.motif,
      utilisateurId: userId,
    });

    return this.mouvementRepo.save(mouvement);
  }

  async findMouvementsByProduit(produitId: string): Promise<MouvementStock[]> {
    return this.mouvementRepo.find({
      where: { produitId },
      relations: ['utilisateur'],
      order: { createdAt: 'DESC' },
    });
  }

  async getAlertes() {
    const produitsCritiques = await this.produitRepo.find({
      where: [
        { stockActuel: 0 },
        { stockActuel: () => '"stock_min"' },
      ],
      relations: ['categorie'],
    });

    return produitsCritiques.map(p => ({
      produitId: p.id,
      nom: p.nom,
      codeSku: p.codeSku,
      stockActuel: p.stockActuel,
      stockMin: p.stockMin,
      typeAlerte: p.stockActuel === 0 ? 'rupture' : 'seuil_bas',
      message: p.stockActuel === 0 
        ? `Rupture de stock: ${p.nom}` 
        : `Stock bas: ${p.nom} (${p.stockActuel}/${p.stockMin})`,
    }));
  }
}
