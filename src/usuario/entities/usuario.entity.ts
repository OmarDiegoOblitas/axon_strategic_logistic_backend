import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum UsuarioRol {
  ADMIN = 'admin',
  COORDINADOR_OPERACIONES = 'coordinador_operaciones',
}

export enum UsuarioEstado {
  ACTIVO = 'activo',
  INACTIVO = 'inactivo',
}

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 150, unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column({ length: 150 })
  nombre: string;

  @Column({ type: 'enum', enum: UsuarioRol, default: UsuarioRol.COORDINADOR_OPERACIONES })
  rol: UsuarioRol;

  @Column({ type: 'enum', enum: UsuarioEstado, default: UsuarioEstado.ACTIVO })
  estado: UsuarioEstado;

  @Column({ type: 'varchar', nullable: true })
  refreshTokenHash: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
