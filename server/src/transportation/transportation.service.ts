import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateTransportationDto } from './dto/create-transportation.dto';
import { UpdateTransportationDto } from './dto/update-transportation.dto';
import { PGDatabase } from '../shared/types/database';
import { InjectDB } from '../shared/decorators/inject-pg.decorator';
import { shipment, transportation } from '../database/schema';
import { eq, ilike, or } from 'drizzle-orm';
import { TransportationFilterDto } from './dto/transportation.dto';

@Injectable()
export class TransportationService {
  private readonly logger = new Logger(TransportationService.name);
  constructor(
    @InjectDB()
    private readonly db: PGDatabase,
  ) {}

  async create(createTransportationDto: CreateTransportationDto) {
    try {
      const [transportationData] = await this.db
        .insert(transportation)
        .values(createTransportationDto)
        .returning();

      this.logger.log(
        `Transportation ${createTransportationDto.name} added successfully`,
      );

      return transportationData;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to create transportation: ${message}`);
      throw new InternalServerErrorException('Failed to create transportation');
    }
  }

  async findAll(queryParams: TransportationFilterDto) {
    try {
      const search = `%${queryParams.search}%`;
      const transportations = await this.db.query.transportation.findMany({
        where: queryParams.search
          ? or(
              ilike(transportation.name, search),
              ilike(transportation.gstNo, search),
              ilike(transportation.email, search),
            )
          : undefined,
      });
      return transportations;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to fetch transportations: ${message}`);
      throw new InternalServerErrorException('Failed to fetch transportations');
    }
  }

  async findOne(id: number) {
    try {
      const transportationData = await this.db.query.transportation.findFirst({
        where: eq(transportation.id, id),
      });

      if (!transportationData) {
        throw new NotFoundException('Transportation not found');
      }
      return transportationData;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to fetch transportation: ${message}`);
      throw new InternalServerErrorException('Failed to fetch transportation');
    }
  }

  async update(id: number, updateTransportationDto: UpdateTransportationDto) {
    await this.findOne(id);

    try {
      const [transportationData] = await this.db
        .update(transportation)
        .set(updateTransportationDto)
        .where(eq(transportation.id, id))
        .returning();

      return transportationData;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to update transportation: ${message}`);
      throw new InternalServerErrorException('Failed to update transportation');
    }
  }

  async remove(id: number) {
    await this.findOne(id);

    try {
      const isShippingExists = await this.db.query.shipment.findFirst({
        where: eq(shipment.transportationId, id),
      });

      if (isShippingExists) {
        throw new BadRequestException('Transportation used in the shipment');
      }

      await this.db.delete(transportation).where(eq(transportation.id, id));
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to delete transportation: ${message}`);
      throw new InternalServerErrorException('Failed to delete transportation');
    }
  }
}
