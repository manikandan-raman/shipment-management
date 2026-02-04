import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, IsOptional } from 'class-validator';
import { TransportationDto } from '../../transportation/dto/transportation.dto';
import { VehicleTypeDto } from '../../vehicle-type/dto/vehicle-type.dto';

export class ShipmenListtDto {
  @ApiProperty({ required: false })
  @IsNumber()
  id: number;

  @ApiProperty({ required: true })
  @IsNumber()
  shipmentNumber: number;

  @ApiProperty({ required: true, type: TransportationDto })
  @IsString()
  transporation: TransportationDto;

  @ApiProperty({ required: true, type: VehicleTypeDto })
  @IsString()
  @IsOptional()
  vehicleType: VehicleTypeDto;

  @ApiProperty()
  @IsString()
  source: string;

  @ApiProperty()
  @IsString()
  destination: string;

  @ApiProperty()
  weight: string;

  @ApiProperty()
  volume: string;

  @ApiProperty()
  quantity: number;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}
