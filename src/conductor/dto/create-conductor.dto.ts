import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import {
  ConductorEstado,
  LicenciaCategoria,
  TipoDocumento,
} from '../entities/conductor.entity';

export class CreateConductorDto {
  @IsString()
  @MaxLength(100)
  nombres: string;

  @IsString()
  @MaxLength(100)
  apellidos: string;

  @IsEnum(TipoDocumento)
  tipoDocumento: TipoDocumento;

  @IsString()
  @MaxLength(20)
  numeroDocumento: string;

  @IsString()
  @MaxLength(20)
  telefono: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  email?: string;

  @IsString()
  @MaxLength(30)
  licenciaNumero: string;

  @IsEnum(LicenciaCategoria)
  licenciaCategoria: LicenciaCategoria;

  @IsDateString()
  licenciaVencimiento: string;

  @IsString()
  @MaxLength(50)
  zona: string;

  @IsOptional()
  @IsEnum(ConductorEstado)
  estado?: ConductorEstado;

  @IsDateString()
  fechaIngreso: string;
}
