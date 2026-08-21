import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { UsuarioService, type UsuarioPublico } from '../usuario/usuario.service';
import { UsuarioEstado } from '../usuario/entities/usuario.entity';
import type { JwtPayload } from './strategies/jwt.strategy';

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult extends TokenPair {
  usuario: UsuarioPublico;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarioService: UsuarioService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(email: string, password: string): Promise<AuthResult> {
    const usuario = await this.usuarioService.findByEmail(email);
    if (!usuario || usuario.estado !== UsuarioEstado.ACTIVO) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const passwordValida = await argon2.verify(usuario.passwordHash, password);
    if (!passwordValida) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const tokens = await this.emitirTokens(usuario.id, usuario.email, usuario.rol);
    return { ...tokens, usuario: this.usuarioService.toPublico(usuario) };
  }

  async refresh(refreshToken: string): Promise<AuthResult> {
    let payload: JwtPayload;
    try {
      payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido o vencido');
    }

    const usuario = await this.usuarioService.findById(payload.sub);
    if (!usuario || !usuario.refreshTokenHash) {
      throw new UnauthorizedException('Sesión no encontrada, inicia sesión de nuevo');
    }

    const coincide = await argon2.verify(usuario.refreshTokenHash, refreshToken);
    if (!coincide) {
      // El refresh token no coincide con el último emitido: posible robo/reuso.
      // Se revoca la sesión completa y se obliga a autenticarse de nuevo.
      await this.usuarioService.setRefreshTokenHash(usuario.id, null);
      throw new UnauthorizedException('Sesión inválida, inicia sesión de nuevo');
    }

    const tokens = await this.emitirTokens(usuario.id, usuario.email, usuario.rol);
    return { ...tokens, usuario: this.usuarioService.toPublico(usuario) };
  }

  async logout(userId: string): Promise<void> {
    await this.usuarioService.setRefreshTokenHash(userId, null);
  }

  private async emitirTokens(sub: string, email: string, rol: JwtPayload['rol']): Promise<TokenPair> {
    const payload: JwtPayload = { sub, email, rol };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.config.get<string>('JWT_ACCESS_SECRET'),
      expiresIn: (this.config.get<string>('JWT_ACCESS_EXPIRES') ?? '15m') as JwtSignOptions['expiresIn'],
    });
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: (this.config.get<string>('JWT_REFRESH_EXPIRES') ?? '7d') as JwtSignOptions['expiresIn'],
    });

    await this.usuarioService.setRefreshTokenHash(sub, refreshToken);

    return { accessToken, refreshToken };
  }
}
