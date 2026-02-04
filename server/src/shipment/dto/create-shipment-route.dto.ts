import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateShipmentRouteDto {
  @ApiProperty()
  @IsString()
  source: string;

  @ApiProperty()
  @IsString()
  destination: string;
}
