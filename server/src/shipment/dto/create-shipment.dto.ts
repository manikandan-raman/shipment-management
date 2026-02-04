import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNumber, IsString } from 'class-validator';
import { CreateShipmentMaterialDto } from './create-shipment-material.dto';
import { CreateShipmentRouteDto } from './create-shipment-route.dto';

export class CreateShipmentDto {
  @ApiProperty({ required: true })
  @IsString()
  shipmentNumber: string;

  @ApiProperty({ required: true })
  @IsNumber()
  transportationId: number;

  @ApiProperty({ required: true })
  @IsNumber()
  vehicleTypeId: number;

  @ApiProperty({ type: [CreateShipmentRouteDto] })
  @IsArray()
  routes: Array<CreateShipmentRouteDto>;

  @ApiProperty({ type: [CreateShipmentMaterialDto] })
  @IsArray()
  material: Array<CreateShipmentMaterialDto>;
}
