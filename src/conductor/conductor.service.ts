import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conductor } from './entities/conductor.entity';
import { CreateConductorDto } from './dto/create-conductor.dto';
import { UpdateConductorDto } from './dto/update-conductor.dto';

@Injectable()
export class ConductorService {
  constructor(
    @InjectRepository(Conductor)
    private readonly conductorRepository: Repository<Conductor>,
  ) {}

  create(createConductorDto: CreateConductorDto): Promise<Conductor> {
    const conductor = this.conductorRepository.create(createConductorDto);
    return this.conductorRepository.save(conductor);
  }

  findAll(): Promise<Conductor[]> {
    return this.conductorRepository.find({
      order: { nombres: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Conductor> {
    const conductor = await this.conductorRepository.findOne({
      where: { id },
      relations: { transportes: true },
    });
    if (!conductor) {
      throw new NotFoundException(`Conductor ${id} no encontrado`);
    }
    return conductor;
  }

  async update(
    id: string,
    updateConductorDto: UpdateConductorDto,
  ): Promise<Conductor> {
    const conductor = await this.findOne(id);
    Object.assign(conductor, updateConductorDto);
    return this.conductorRepository.save(conductor);
  }

  async remove(id: string): Promise<void> {
    const result = await this.conductorRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Conductor ${id} no encontrado`);
    }
  }
}
