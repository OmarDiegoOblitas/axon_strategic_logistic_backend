import 'dotenv/config';
import { DataSource } from 'typeorm';
import { Conductor } from '../conductor/entities/conductor.entity';
import { Transporte } from '../transporte/entities/transporte.entity';
import { Usuario } from '../usuario/entities/usuario.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [Conductor, Transporte, Usuario],
  synchronize: true,
});
