import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';

const CARRILES = ['PC', 'SWITCH', 'ROTACION'];
const ESTADOS = ['PENDIENTE', 'EN_CURSO', 'FINALIZADO', 'ABANDONADO'];

export class CreateGameDto {
  @IsString()
  @MaxLength(200)
  titulo: string;

  @IsIn(CARRILES)
  carril: string;

  @IsString()
  @MaxLength(40)
  plataforma: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  fase?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  turno?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  genero?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  horasTexto?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  horasEstimadas?: number;

  @IsOptional()
  @IsBoolean()
  esColoso?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  rolRitmo?: string;

  @IsOptional()
  @IsIn(ESTADOS)
  estado?: string;

  /** Posición explícita; si se omite se calcula max(orden)+1 en el carril. */
  @IsOptional()
  @IsInt()
  orden?: number;
}

export class UpdateGameDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  titulo?: string;

  @IsOptional()
  @IsIn(CARRILES)
  carril?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  plataforma?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  fase?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  turno?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  genero?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  horasTexto?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  horasEstimadas?: number;

  @IsOptional()
  @IsBoolean()
  esColoso?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  rolRitmo?: string;

  @IsOptional()
  @IsIn(ESTADOS)
  estado?: string;

  /** Nota/reseña de cierre (opcional). null para limpiarla. */
  @IsOptional()
  @IsString()
  notaCierre?: string | null;
}

export class ReorderGamesDto {
  @IsIn(CARRILES)
  carril: string;

  @IsArray()
  @IsUUID('all', { each: true })
  orderedIds: string[];
}
