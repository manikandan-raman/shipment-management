import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { eq, ilike } from 'drizzle-orm';
import { shipment, vehicleType } from '../database/schema';
import { InjectDB } from '../shared/decorators/inject-pg.decorator';
import { PGDatabase } from '../shared/types/database';
import { CreateVehicleTypeDto } from './dto/create-vehicle-type.dto';
import { UpdateVehicleTypeDto } from './dto/update-vehicle-type.dto';
import { VehicleTypeFilterDto } from './dto/vehicle-type.dto';

@Injectable()
export class VehicleTypeService {
  private readonly logger = new Logger(VehicleTypeService.name);
  constructor(
    @InjectDB()
    private readonly db: PGDatabase,
  ) {}

  async create(createVehicleTypeDto: CreateVehicleTypeDto) {
    try {
      const [vehicleTypeData] = await this.db
        .insert(vehicleType)
        .values(createVehicleTypeDto)
        .returning();

      this.logger.log(
        `VehicleType ${createVehicleTypeDto.name} added successfully`,
      );

      return vehicleTypeData;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to create vehicle type: ${message}`);
      throw new InternalServerErrorException('Failed to create vehicle type');
    }
  }

  async findAll(queryParams: VehicleTypeFilterDto) {
    try {
      const search = `%${queryParams.search}%`;
      const vehicleTypes = await this.db.query.vehicleType.findMany({
        where: queryParams.search
          ? ilike(vehicleType.name, search)
          : undefined,
      });
      return vehicleTypes;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to fetch vehicle types: ${message}`);
      throw new InternalServerErrorException('Failed to fetch vehicle types');
    }
  }

  async findOne(id: number) {
    try {
      const vehicleTypeData = await this.db.query.vehicleType.findFirst({
        where: eq(vehicleType.id, id),
      });

      if (!vehicleTypeData) {
        throw new NotFoundException('VehicleType not found');
      }
      return vehicleTypeData;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to fetch vehicle type: ${message}`);
      throw new InternalServerErrorException('Failed to fetch vehicle type');
    }
  }

  async update(id: number, updateVehicleTypeDto: UpdateVehicleTypeDto) {
    await this.findOne(id);

    try {
      const [vehicleTypeData] = await this.db
        .update(vehicleType)
        .set(updateVehicleTypeDto)
        .where(eq(vehicleType.id, id))
        .returning();

      return vehicleTypeData;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to update vehicle type: ${message}`);
      throw new InternalServerErrorException('Failed to update vehicle type');
    }
  }

  async remove(id: number) {
    await this.findOne(id);

    try {
      const isShippingExists = await this.db.query.shipment.findFirst({
        where: eq(shipment.vehicleTypeId, id),
      });

      if (isShippingExists) {
        throw new BadRequestException('Vehicle type used in the shipment');
      }

      await this.db.delete(vehicleType).where(eq(vehicleType.id, id));
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to delete vehicle type: ${message}`);
      throw new InternalServerErrorException('Failed to delete vehicle type');
    }
  }
}
