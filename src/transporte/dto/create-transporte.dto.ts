import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { TransporteEstado, TransporteTipo } from '../entities/transporte.entity';

export class CreateTransporteDto {
  @IsString()
  @MaxLength(10)
  placa: string;

  @IsEnum(TransporteTipo)
  tipo: TransporteTipo;

  @IsString()
  @MaxLength(50)
  marca: string;

  @IsString()
  @MaxLength(50)
  modelo: string;

  @IsInt()
  anioFabricacion: number;

  @IsNumber()
  @Min(0)
  capacidadCargaKg: number;

  @IsOptional()
  @IsUUID()
  conductorAsignadoId?: string | null;

  @IsString()
  @MaxLength(50)
  zona: string;

  @IsOptional()
  @IsEnum(TransporteEstado)
  estado?: TransporteEstado;

  @IsDateString()
  soatVencimiento: string;

  @IsDateString()
  revisionTecnicaVencimiento: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  kilometraje?: number;
}
