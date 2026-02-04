import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateMaterialDto } from './dto/create-material.dto';
import { UpdateMaterialDto } from './dto/update-material.dto';
import { MaterialFilterDto } from './dto/material.dto';
import { eq, ilike, or } from 'drizzle-orm';
import { material } from '../database/schema';
import { InjectDB } from '../shared/decorators/inject-pg.decorator';
import { PGDatabase } from '../shared/types/database';

@Injectable()
export class MaterialService {
  private readonly logger = new Logger(MaterialService.name);
  constructor(
    @InjectDB()
    private readonly db: PGDatabase,
  ) {}

  async create(createMaterialDto: CreateMaterialDto) {
    try {
      const [materialData] = await this.db
        .insert(material)
        .values(createMaterialDto)
        .returning();

      this.logger.log(`Material ${createMaterialDto.name} added successfully`);

      return materialData;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to create material: ${message}`);
      throw new InternalServerErrorException('Failed to create material');
    }
  }

  async findAll(queryParams: MaterialFilterDto) {
    try {
      const search = `%${queryParams.search}%`;
      const materials = await this.db.query.material.findMany({
        where: queryParams.search
          ? or(ilike(material.name, search), ilike(material.category, search))
          : undefined,
      });
      return materials;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to fetch materials: ${message}`);
      throw new InternalServerErrorException('Failed to fetch materials');
    }
  }

  async findOne(id: number) {
    try {
      const materialData = await this.db.query.material.findFirst({
        where: eq(material.id, id),
      });

      if (!materialData) {
        throw new NotFoundException('Material not found');
      }
      return materialData;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to fetch material: ${message}`);
      throw new InternalServerErrorException('Failed to fetch material');
    }
  }

  async update(id: number, updateMaterialDto: UpdateMaterialDto) {
    await this.findOne(id);

    try {
      const [materialData] = await this.db
        .update(material)
        .set(updateMaterialDto)
        .where(eq(material.id, id))
        .returning();

      return materialData;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to update material: ${message}`);
      throw new InternalServerErrorException('Failed to update material');
    }
  }

  async remove(id: number) {
    await this.findOne(id);

    try {
      await this.db.delete(material).where(eq(material.id, id));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to delete material: ${message}`);
      throw new InternalServerErrorException('Failed to delete material');
    }
  }
}
