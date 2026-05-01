import {
  IsUUID,
  IsString,
  IsNumber,
  IsOptional,
  IsArray,
  ValidateNested,
  IsEnum,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class LigneTransactionDto {
  @IsUUID()
  produit_id: string;

  @IsNumber()
  @Min(1)
  quantite: number;

  @IsNumber()
  @Min(0)
  prix_unitaire: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  remise_ligne?: number;
}

export class CreateTransactionDto {
  @IsUUID()
  session_id: string;

  @IsEnum(['vente', 'remboursement', 'retrait', 'depot'])
  type: 'vente' | 'remboursement' | 'retrait' | 'depot';

  @IsNumber()
  @Min(0)
  montant_total: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  montant_ht?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  tva_total?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  remise?: number;

  @IsEnum(['especes', 'carte', 'mobile_money', 'cheque', 'mixte'])
  mode_paiement: 'especes' | 'carte' | 'mobile_money' | 'cheque' | 'mixte';

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LigneTransactionDto)
  lignes: LigneTransactionDto[];
}

export class AnnulerTransactionDto {
  @IsString()
  raison: string;
}
