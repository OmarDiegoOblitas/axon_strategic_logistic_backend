import { randomBytes } from 'crypto';
import * as argon2 from 'argon2';
import { AppDataSource } from './data-source';
import { Usuario, UsuarioEstado, UsuarioRol } from '../usuario/entities/usuario.entity';

function generarPasswordAleatoria(): string {
  return randomBytes(12).toString('base64url');
}

async function seedUsuario() {
  await AppDataSource.initialize();
  const usuarioRepo = AppDataSource.getRepository(Usuario);

  const email = process.env.SEED_ADMIN_EMAIL ?? 'admin@axoncore.pe';
  const yaExiste = await usuarioRepo.findOne({ where: { email } });
  if (yaExiste) {
    console.log(`Ya existe un usuario con el correo ${email}. No se vuelve a sembrar.`);
    await AppDataSource.destroy();
    return;
  }

  const passwordGenerada = !process.env.SEED_ADMIN_PASSWORD;
  const password = process.env.SEED_ADMIN_PASSWORD || generarPasswordAleatoria();
  const passwordHash = await argon2.hash(password);

  const usuario = usuarioRepo.create({
    email,
    nombre: process.env.SEED_ADMIN_NOMBRE ?? 'Administrador AXON',
    passwordHash,
    rol: UsuarioRol.ADMIN,
    estado: UsuarioEstado.ACTIVO,
  });
  await usuarioRepo.save(usuario);

  console.log(`Usuario admin creado: ${email}`);
  if (passwordGenerada) {
    console.log(`Contraseña generada (guárdala, no se vuelve a mostrar): ${password}`);
  } else {
    console.log('Contraseña: la definida en SEED_ADMIN_PASSWORD (.env)');
  }

  await AppDataSource.destroy();
}

seedUsuario().catch((error) => {
  console.error('Error al sembrar el usuario admin:', error);
  process.exit(1);
});
