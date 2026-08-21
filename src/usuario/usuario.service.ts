import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as argon2 from 'argon2';
import { Usuario, UsuarioEstado, UsuarioRol } from './entities/usuario.entity';

export interface UsuarioPublico {
  id: string;
  email: string;
  nombre: string;
  rol: UsuarioRol;
  estado: UsuarioEstado;
}

interface CrearUsuarioInput {
  email: string;
  password: string;
  nombre: string;
  rol: UsuarioRol;
}

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {}

  findByEmail(email: string): Promise<Usuario | null> {
    return this.usuarioRepository.findOne({ where: { email } });
  }

  findById(id: string): Promise<Usuario | null> {
    return this.usuarioRepository.findOne({ where: { id } });
  }

  async create(input: CrearUsuarioInput): Promise<Usuario> {
    const passwordHash = await argon2.hash(input.password);
    const usuario = this.usuarioRepository.create({
      email: input.email,
      nombre: input.nombre,
      rol: input.rol,
      passwordHash,
    });
    return this.usuarioRepository.save(usuario);
  }

  async setRefreshTokenHash(id: string, refreshToken: string | null): Promise<void> {
    const refreshTokenHash = refreshToken ? await argon2.hash(refreshToken) : null;
    await this.usuarioRepository.update(id, { refreshTokenHash });
  }

  toPublico(usuario: Usuario): UsuarioPublico {
    return {
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      rol: usuario.rol,
      estado: usuario.estado,
    };
  }
}
