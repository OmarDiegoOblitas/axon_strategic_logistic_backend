import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Conductor } from '../../conductor/entities/conductor.entity';

export enum TransporteTipo {
  MOTO = 'moto',
  CAMIONETA = 'camioneta',
  FURGON = 'furgon',
  CAMION = 'camion',
}

export enum TransporteEstado {
  DISPONIBLE = 'disponible',
  EN_USO = 'en_uso',
  MANTENIMIENTO = 'mantenimiento',
  INACTIVO = 'inactivo',
}

@Entity('transportes')
export class Transporte {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 10, unique: true })
  placa: string;

  @Column({ type: 'enum', enum: TransporteTipo })
  tipo: TransporteTipo;

  @Column({ length: 50 })
  marca: string;

  @Column({ length: 50 })
  modelo: string;

  @Column({ type: 'int' })
  anioFabricacion: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  capacidadCargaKg: number;

  @ManyToOne(() => Conductor, (conductor) => conductor.transportes, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'conductorAsignadoId' })
  conductorAsignado: Conductor | null;

  @Column({ type: 'uuid', nullable: true })
  conductorAsignadoId: string | null;

  @Column({ length: 50 })
  zona: string;

  @Column({
    type: 'enum',
    enum: TransporteEstado,
    default: TransporteEstado.DISPONIBLE,
  })
  estado: TransporteEstado;

  @Column({ type: 'date' })
  soatVencimiento: string;

  @Column({ type: 'date' })
  revisionTecnicaVencimiento: string;

  @Column({ type: 'int', default: 0 })
  kilometraje: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
