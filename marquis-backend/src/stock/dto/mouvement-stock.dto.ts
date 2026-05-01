import { IsString, IsNumber, IsOptional, IsEnum, Min } from 'class-validator';

export enum TypeMouvement {
  ENTREE = 'entree',
  SORTIE = 'sortie',
  AJUSTEMENT = 'ajustement',
  INVENTAIRE = 'inventaire',
}

export class CreateMouvementStockDto {
  @IsString()
  produitId: string;

  @IsEnum(TypeMouvement)
  typeMouvement: TypeMouvement;

  @IsNumber()
  quantite: number;

  @IsString()
  @IsOptional()
  reference?: string;

  @IsString()
  @IsOptional()
  motif?: string;
}
