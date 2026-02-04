import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, IsOptional } from 'class-validator';

export class VehicleTypeFilterDto {
  @ApiProperty({ required: false })
  @IsOptional()
  search: string;
}

export class VehicleTypeDto {
  @ApiProperty({ required: false })
  @IsNumber()
  id: number;

  @ApiProperty({ required: true })
  @IsString()
  name: string;

  @ApiProperty({ required: true })
  @IsString()
  @IsOptional()
  weightInKg: string;

  @ApiProperty({ required: true })
  @IsString()
  volumeInCft: string;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}
