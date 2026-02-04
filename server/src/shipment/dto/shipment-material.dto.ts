import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

export class ShipmentMaterialDto {
  @ApiProperty({ required: false })
  @IsNumber()
  id: number;

  @ApiProperty()
  @IsNumber()
  material_id: number;

  @ApiProperty()
  @IsNumber()
  shipment_route_id: number;

  @ApiProperty()
  @IsString()
  weight: string;

  @ApiProperty()
  @IsString()
  volume: string;

  @ApiProperty()
  @IsNumber()
  quantity: number;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}
