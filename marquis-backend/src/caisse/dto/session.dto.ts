import { IsUUID, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class OuvrirSessionDto {
  @IsUUID()
  caisse_id: string;

  @IsNumber()
  @Min(0)
  fond_ouverture: number;
}

export class CloturerSessionDto {
  @IsNumber()
  @Min(0)
  fond_reel: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  total_especes?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  total_carte?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  total_mobile?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  total_cheques?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  total_remboursements?: number;

  @IsString()
  @IsOptional()
  commentaire_cloture?: string;
}
