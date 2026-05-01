import { IsString, IsOptional, IsNumber, IsBoolean, Min, IsUUID } from 'class-validator';

export class CreateProduitDto {
  @IsString()
  codeSku: string;

  @IsString()
  nom: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsUUID()
  @IsOptional()
  categorieId?: string;

  @IsNumber()
  @IsOptional()
  prixAchat?: number;

  @IsNumber()
  prixVente: number;

  @IsNumber()
  @IsOptional()
  prixPromo?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  stockActuel?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  stockMin?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  stockMax?: number;

  @IsString()
  @IsOptional()
  unite?: string;

  @IsBoolean()
  @IsOptional()
  gestionStock?: boolean;

  @IsBoolean()
  @IsOptional()
  actif?: boolean;

  @IsString()
  @IsOptional()
  imageUrl?: string;
}

export class UpdateProduitDto {
  @IsString()
  @IsOptional()
  nom?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsUUID()
  @IsOptional()
  categorieId?: string;

  @IsNumber()
  @IsOptional()
  prixAchat?: number;

  @IsNumber()
  @IsOptional()
  prixVente?: number;

  @IsNumber()
  @IsOptional()
  prixPromo?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  stockActuel?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  stockMin?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  stockMax?: number;

  @IsString()
  @IsOptional()
  unite?: string;

  @IsBoolean()
  @IsOptional()
  gestionStock?: boolean;

  @IsBoolean()
  @IsOptional()
  actif?: boolean;

  @IsString()
  @IsOptional()
  imageUrl?: string;
}
