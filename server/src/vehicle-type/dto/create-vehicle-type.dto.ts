import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class CreateVehicleTypeDto {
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
}
