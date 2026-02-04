import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsAlphanumeric, IsEmail, IsOptional } from 'class-validator';

export class CreateTransportationDto {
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
}
