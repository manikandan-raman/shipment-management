import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, IsOptional, IsArray } from 'class-validator';
import { TransportationDto } from '../../transportation/dto/transportation.dto';
import { VehicleTypeDto } from '../../vehicle-type/dto/vehicle-type.dto';
import { ShipmentRouteDto } from './shipment-route.dto';
import { ShipmentMaterialDto } from './shipment-material.dto';

export class ShipmentFilterDto {
  @ApiProperty({ required: false })
  @IsOptional()
  search: string;
}

export class ShipmentDto {
  @ApiProperty({ required: false })
  @IsNumber()
  id: number;

  @ApiProperty({ required: true })
  @IsNumber()
  shipmentNumber: number;

  @ApiProperty({ required: true })
  @IsString()
  transportation: TransportationDto;

  @ApiProperty({ required: true })
  @IsString()
  @IsOptional()
  vehicleType: VehicleTypeDto;

  @IsArray()
  shipmentRoute: ShipmentRouteDto[];

  @IsArray()
  shipmentMaterial: ShipmentMaterialDto[];

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}
