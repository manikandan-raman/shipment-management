import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';
import { ShipmentFilterDto } from './dto/shipment.dto';
import { eq, ilike } from 'drizzle-orm';
import { shipment, shipmentMaterial, shipmentRoute } from '../database/schema';
import { InjectDB } from '../shared/decorators/inject-pg.decorator';
import { PGDatabase } from '../shared/types/database';
import { ShipmentDto } from './dto/shipment.dto';
import { ShipmenListtDto } from './dto/shipment-list.dto';

@Injectable()
export class ShipmentService {
  private readonly logger = new Logger(ShipmentService.name);
  constructor(
    @InjectDB()
    private readonly db: PGDatabase,
  ) {}

  async create(createShipmentDto: CreateShipmentDto) {
    try {
      const shipmentData = await this.db.transaction(async (tx) => {
        const [newShipment] = await tx
          .insert(shipment)
          .values({
            shipmentNumber: createShipmentDto.shipmentNumber,
            transportationId: createShipmentDto.transportationId,
            vehicleTypeId: createShipmentDto.vehicleTypeId,
          })
          .returning();

        const routePromises = createShipmentDto.routes.map((route) =>
          tx
            .insert(shipmentRoute)
            .values({
              shipmentId: newShipment.id,
              source: route.source,
              destination: route.destination,
            })
            .returning(),
        );

        const createdRoutes = await Promise.all(routePromises);

        const materialPromises = createShipmentDto.material.map(async (mat) => {
          const matchingRoute = createdRoutes
            .flat()
            .find(
              (r) =>
                r.source === mat.source && r.destination === mat.destination,
            );

          if (!matchingRoute) {
            throw new BadRequestException(
              `No matching route found for material ${mat.materialId} from ${mat.source} to ${mat.destination}`,
            );
          }

          return tx.insert(shipmentMaterial).values({
            shipmentId: newShipment.id,
            materialId: mat.materialId,
            shipmentRouteId: matchingRoute.id,
            weight: mat.weight,
            volume: mat.volume,
            quantity: mat.quantity,
          });
        });

        await Promise.all(materialPromises);

        return newShipment;
      });

      this.logger.log(`Shipment added successfully`);

      return shipmentData;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to create shipment: ${message}`);
      throw new InternalServerErrorException('Failed to create shipment');
    }
  }

  async findAll(queryParams: ShipmentFilterDto) {
    try {
      const search = `%${queryParams.search}%`;
      const shipments = await this.db.query.shipment.findMany({
        where: queryParams.search
          ? ilike(shipment.shipmentNumber, search)
          : undefined,
        with: {
          transportation: true,
          vehicleType: true,
          shipmentRoute: {
            orderBy: (shipmentRoute, { asc }) => [asc(shipmentRoute.createdAt)],
          },
          shipmentMaterial: true,
        },
      });
      return this.transformShipment(shipments as unknown as ShipmentDto[]);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to fetch shipments: ${message}`);
      throw new InternalServerErrorException('Failed to fetch shipments');
    }
  }

  transformShipment(shipments: ShipmentDto[]) {
    const output: ShipmenListtDto[] = [];
    for (const ship of shipments) {
      const source = ship.shipmentRoute[0].source;
      const destination =
        ship.shipmentRoute[ship.shipmentRoute.length - 1].destination;

      const obj: ShipmenListtDto = {
        id: ship.id,
        shipmentNumber: ship.shipmentNumber,
        source,
        destination,
        weight: String(
          ship.shipmentMaterial.reduce((accumulator, currentValue) => {
            return (
              parseFloat(accumulator.toString()) +
              parseFloat(currentValue.volume)
            );
          }, 0),
        ),
        volume: String(
          ship.shipmentMaterial.reduce((accumulator, currentValue) => {
            return (
              parseFloat(accumulator.toString()) +
              parseFloat(currentValue.weight)
            );
          }, 0),
        ),
        quantity: ship.shipmentMaterial.reduce((accumulator, currentValue) => {
          return accumulator + currentValue.quantity;
        }, 0),
        transporation: ship.transportation,
        vehicleType: ship.vehicleType,
        createdAt: ship.createdAt,
        updatedAt: ship.updatedAt,
      };
      output.push(obj);
    }
    return output;
  }

  async findOne(id: number) {
    try {
      const shipmentData = await this.db.query.shipment.findFirst({
        where: eq(shipment.id, id),
        with: {
          shipmentRoute: {
            orderBy: (shipmentRoute, { asc }) => [asc(shipmentRoute.createdAt)],
          },
          shipmentMaterial: true,
        },
      });

      if (!shipmentData) {
        throw new NotFoundException('Shipment not found');
      }

      // Transform to edit-friendly format
      const routes = shipmentData.shipmentRoute.map((route) => ({
        source: route.source,
        destination: route.destination,
      }));

      const material = shipmentData.shipmentMaterial.map((mat) => {
        const matchingRoute = shipmentData.shipmentRoute.find(
          (r) => r.id === mat.shipmentRouteId,
        );
        return {
          materialId: mat.materialId,
          source: matchingRoute?.source || '',
          destination: matchingRoute?.destination || '',
          weight: mat.weight,
          volume: mat.volume,
          quantity: mat.quantity,
        };
      });

      return {
        id: shipmentData.id,
        shipmentNumber: shipmentData.shipmentNumber,
        transportationId: shipmentData.transportationId,
        vehicleTypeId: shipmentData.vehicleTypeId,
        routes,
        material,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to fetch shipment: ${message}`);
      throw new InternalServerErrorException('Failed to fetch shipment');
    }
  }

  async update(id: number, updateShipmentDto: UpdateShipmentDto) {
    await this.findOne(id);

    try {
      return await this.db.transaction(async (tx) => {
        const [updatedShipment] = await tx
          .update(shipment)
          .set({
            shipmentNumber: updateShipmentDto.shipmentNumber,
            transportationId: updateShipmentDto.transportationId,
            vehicleTypeId: updateShipmentDto.vehicleTypeId,
            updatedAt: new Date(),
          })
          .where(eq(shipment.id, id))
          .returning();

        let createdRoutes;
        if (
          updateShipmentDto &&
          updateShipmentDto.routes &&
          updateShipmentDto.routes.length > 0
        ) {
          await tx
            .delete(shipmentRoute)
            .where(eq(shipmentRoute.shipmentId, id));
          const routePromises = updateShipmentDto.routes.map((route) =>
            tx
              .insert(shipmentRoute)
              .values({
                shipmentId: id,
                source: route.source,
                destination: route.destination,
              })
              .returning(),
          );

          createdRoutes = await Promise.all(routePromises);
        }

        if (
          updateShipmentDto &&
          updateShipmentDto.material &&
          updateShipmentDto.material.length > 0 &&
          Array.isArray(createdRoutes) &&
          createdRoutes.length > 0
        ) {
          // Delete existing materials before inserting new ones
          await tx
            .delete(shipmentMaterial)
            .where(eq(shipmentMaterial.shipmentId, id));

          const materialPromises = updateShipmentDto.material.map(
            async (mat) => {
              const matchingRoute = createdRoutes
                .flat()
                .find(
                  (r: { source: string; destination: string }) =>
                    r.source === mat.source &&
                    r.destination === mat.destination,
                );

              if (!matchingRoute) {
                throw new BadRequestException(
                  `No matching route found for material ${mat.materialId}`,
                );
              }

              if (mat.source && mat.destination) {
                return tx.insert(shipmentMaterial).values({
                  shipmentId: id,
                  materialId: mat.materialId,
                  shipmentRouteId: matchingRoute.id,
                  weight: mat.weight,
                  volume: mat.volume,
                  quantity: mat.quantity,
                });
              }
            },
          );

          await Promise.all(materialPromises);
        }
        return updatedShipment;
      });
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to update shipment: ${message}`);
      throw new InternalServerErrorException('Failed to update shipment');
    }
  }

  async remove(id: number) {
    await this.findOne(id);

    try {
      await this.db.delete(shipment).where(eq(shipment.id, id));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to delete shipment: ${message}`);
      throw new InternalServerErrorException('Failed to delete shipment');
    }
  }
}
