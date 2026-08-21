import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transporte } from './entities/transporte.entity';
import { CreateTransporteDto } from './dto/create-transporte.dto';
import { UpdateTransporteDto } from './dto/update-transporte.dto';

@Injectable()
export class TransporteService {
  constructor(
    @InjectRepository(Transporte)
    private readonly transporteRepository: Repository<Transporte>,
  ) {}

  create(createTransporteDto: CreateTransporteDto): Promise<Transporte> {
    const transporte = this.transporteRepository.create(createTransporteDto);
    return this.transporteRepository.save(transporte);
  }

  findAll(): Promise<Transporte[]> {
    return this.transporteRepository.find({
      relations: { conductorAsignado: true },
      order: { placa: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Transporte> {
    const transporte = await this.transporteRepository.findOne({
      where: { id },
      relations: { conductorAsignado: true },
    });
    if (!transporte) {
      throw new NotFoundException(`Transporte ${id} no encontrado`);
    }
    return transporte;
  }

  async update(
    id: string,
    updateTransporteDto: UpdateTransporteDto,
  ): Promise<Transporte> {
    const transporte = await this.findOne(id);
    Object.assign(transporte, updateTransporteDto);
    return this.transporteRepository.save(transporte);
  }

  async remove(id: string): Promise<void> {
    const result = await this.transporteRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Transporte ${id} no encontrado`);
    }
  }
}
