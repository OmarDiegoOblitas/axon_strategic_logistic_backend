import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Transporte } from '../../transporte/entities/transporte.entity';

export enum TipoDocumento {
  DNI = 'DNI',
  CE = 'CE',
  PASAPORTE = 'PASAPORTE',
}

export enum LicenciaCategoria {
  A = 'A',
  B = 'B',
  C = 'C',
  M = 'M',
  P = 'P',
}

export enum ConductorEstado {
  DISPONIBLE = 'disponible',
  EN_RUTA = 'en_ruta',
  INACTIVO = 'inactivo',
  SUSPENDIDO = 'suspendido',
}

@Entity('conductores')
export class Conductor {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  nombres: string;

  @Column({ length: 100 })
  apellidos: string;

  @Column({ type: 'enum', enum: TipoDocumento })
  tipoDocumento: TipoDocumento;

  @Column({ length: 20, unique: true })
  numeroDocumento: string;

  @Column({ length: 20 })
  telefono: string;

  @Column({ type: 'varchar', length: 150, unique: true, nullable: true })
  email: string | null;

  @Column({ length: 30 })
  licenciaNumero: string;

  @Column({ type: 'enum', enum: LicenciaCategoria })
  licenciaCategoria: LicenciaCategoria;

  @Column({ type: 'date' })
  licenciaVencimiento: string;

  @Column({ length: 50 })
  zona: string;

  @Column({
    type: 'enum',
    enum: ConductorEstado,
    default: ConductorEstado.DISPONIBLE,
  })
  estado: ConductorEstado;

  @Column({ type: 'date' })
  fechaIngreso: string;

  @OneToMany(() => Transporte, (transporte) => transporte.conductorAsignado)
  transportes: Transporte[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
