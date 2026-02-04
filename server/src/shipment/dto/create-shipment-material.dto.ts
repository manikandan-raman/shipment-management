import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';

export class CreateShipmentMaterialDto {
  @ApiProperty()
  @IsNumber()
  materialId: number;

  @ApiProperty()
  @IsString()
  source: string;

  @ApiProperty()
  @IsString()
  destination: string;

  @ApiProperty()
  @IsString()
  weight: string;

  @ApiProperty()
  @IsString()
  volume: string;

  @ApiProperty()
  @IsNumber()
  quantity: number;
}
