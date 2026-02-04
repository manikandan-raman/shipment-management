import { ApiProperty } from '@nestjs/swagger';
import {
  IsAlphanumeric,
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class TransportationDto {
  @ApiProperty({ required: false })
  @IsNumber()
  id: number;

  @ApiProperty({ required: true })
  @IsString()
  name: string;

  @ApiProperty({ required: true })
  @IsAlphanumeric()
  gstNo: string;

  @ApiProperty({ required: true })
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  address: string;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}

export class TransportationFilterDto {
  @ApiProperty({ required: false })
  @IsOptional()
  search: string;
}
