import { AppDataSource } from './data-source';
import {
  Conductor,
  ConductorEstado,
  LicenciaCategoria,
  TipoDocumento,
} from '../conductor/entities/conductor.entity';
import {
  Transporte,
  TransporteEstado,
  TransporteTipo,
} from '../transporte/entities/transporte.entity';

function slug(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '');
}

const TIPO_POR_VEHICULO: Record<string, TransporteTipo> = {
  Moto: TransporteTipo.MOTO,
  Camioneta: TransporteTipo.CAMIONETA,
  Furgón: TransporteTipo.FURGON,
};

const CATEGORIA_POR_TIPO: Record<TransporteTipo, LicenciaCategoria> = {
  [TransporteTipo.MOTO]: LicenciaCategoria.A,
  [TransporteTipo.CAMIONETA]: LicenciaCategoria.B,
  [TransporteTipo.FURGON]: LicenciaCategoria.C,
  [TransporteTipo.CAMION]: LicenciaCategoria.C,
};

const MARCA_MODELO_POR_TIPO: Record<TransporteTipo, { marca: string; modelo: string; capacidadCargaKg: number }> = {
  [TransporteTipo.MOTO]: { marca: 'Honda', modelo: 'Wave 110', capacidadCargaKg: 50 },
  [TransporteTipo.CAMIONETA]: { marca: 'Toyota', modelo: 'Hilux', capacidadCargaKg: 1000 },
  [TransporteTipo.FURGON]: { marca: 'Hyundai', modelo: 'H100', capacidadCargaKg: 1500 },
  [TransporteTipo.CAMION]: { marca: 'Isuzu', modelo: 'NPR', capacidadCargaKg: 4000 },
};

const ESTADO_TRANSPORTE_POR_CONDUCTOR: Record<ConductorEstado, TransporteEstado> = {
  [ConductorEstado.DISPONIBLE]: TransporteEstado.DISPONIBLE,
  [ConductorEstado.EN_RUTA]: TransporteEstado.EN_USO,
  [ConductorEstado.INACTIVO]: TransporteEstado.INACTIVO,
  [ConductorEstado.SUSPENDIDO]: TransporteEstado.MANTENIMIENTO,
};

// Adaptado de frontend/server/data/drivers.ts para mantener coherencia con el demo visual.
const DRIVERS_SEED = [
  { nombre: 'Renzo Salcedo', documento: '45231190', telefono: '+51 988 111 000', vehiculo: 'Furgón', placa: 'F1A-234', zona: 'Lima Centro', estado: ConductorEstado.EN_RUTA },
  { nombre: 'Katherine Solís', documento: '46102938', telefono: '+51 988 111 001', vehiculo: 'Moto', placa: 'M2B-118', zona: 'Lima Centro', estado: ConductorEstado.EN_RUTA },
  { nombre: 'Iván Chumpitaz', documento: '43829201', telefono: '+51 988 111 002', vehiculo: 'Camioneta', placa: 'C3C-559', zona: 'Lima Norte', estado: ConductorEstado.DISPONIBLE },
  { nombre: 'Grecia Ponte', documento: '47281039', telefono: '+51 988 111 003', vehiculo: 'Moto', placa: 'M4D-901', zona: 'Lima Sur', estado: ConductorEstado.EN_RUTA },
  { nombre: 'Bruno Farfán', documento: '41928374', telefono: '+51 988 111 004', vehiculo: 'Furgón', placa: 'F5E-772', zona: 'Callao', estado: ConductorEstado.DISPONIBLE },
  { nombre: 'Ximena Reyes', documento: '48123765', telefono: '+51 988 111 005', vehiculo: 'Moto', placa: 'M6F-330', zona: 'Lima Este', estado: ConductorEstado.EN_RUTA },
  { nombre: 'Piero Gonzales', documento: '42918475', telefono: '+51 988 111 006', vehiculo: 'Camioneta', placa: 'C7G-215', zona: 'Lima Norte', estado: ConductorEstado.INACTIVO },
  { nombre: 'Milagros Ibáñez', documento: '49182736', telefono: '+51 988 111 007', vehiculo: 'Moto', placa: 'M8H-604', zona: 'Callao', estado: ConductorEstado.DISPONIBLE },
];

async function seed() {
  await AppDataSource.initialize();

  const conductorRepo = AppDataSource.getRepository(Conductor);
  const transporteRepo = AppDataSource.getRepository(Transporte);

  const yaExisten = await conductorRepo.count();
  if (yaExisten > 0) {
    console.log(`Ya existen ${yaExisten} conductores, no se vuelve a sembrar. Borra la tabla si quieres reiniciar.`);
    await AppDataSource.destroy();
    return;
  }

  for (const driver of DRIVERS_SEED) {
    const [nombres, ...resto] = driver.nombre.split(' ');
    const apellidos = resto.join(' ');
    const tipo = TIPO_POR_VEHICULO[driver.vehiculo];

    const conductor = await conductorRepo.save(
      conductorRepo.create({
        nombres,
        apellidos,
        tipoDocumento: TipoDocumento.DNI,
        numeroDocumento: driver.documento,
        telefono: driver.telefono,
        email: `${slug(nombres)}.${slug(apellidos)}@axoncore.pe`,
        licenciaNumero: `LIC-${driver.documento}`,
        licenciaCategoria: CATEGORIA_POR_TIPO[tipo],
        licenciaVencimiento: '2027-12-31',
        zona: driver.zona,
        estado: driver.estado,
        fechaIngreso: '2025-01-10',
      }),
    );

    const { marca, modelo, capacidadCargaKg } = MARCA_MODELO_POR_TIPO[tipo];

    await transporteRepo.save(
      transporteRepo.create({
        placa: driver.placa,
        tipo,
        marca,
        modelo,
        anioFabricacion: 2022,
        capacidadCargaKg,
        conductorAsignadoId: conductor.id,
        zona: driver.zona,
        estado: ESTADO_TRANSPORTE_POR_CONDUCTOR[driver.estado],
        soatVencimiento: '2027-05-01',
        revisionTecnicaVencimiento: '2027-05-01',
        kilometraje: 20000,
      }),
    );
  }

  console.log(`Sembrados ${DRIVERS_SEED.length} conductores y sus transportes.`);
  await AppDataSource.destroy();
}

seed().catch((error) => {
  console.error('Error al sembrar datos:', error);
  process.exit(1);
});
