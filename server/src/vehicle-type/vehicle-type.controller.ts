import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { ApiNotFoundResponse } from '@nestjs/swagger';
import { CreateVehicleTypeDto } from './dto/create-vehicle-type.dto';
import { UpdateVehicleTypeDto } from './dto/update-vehicle-type.dto';
import { VehicleTypeFilterDto } from './dto/vehicle-type.dto';
import { VehicleTypeService } from './vehicle-type.service';

@Controller('vehicle-types')
export class VehicleTypeController {
  constructor(private readonly vehicleTypeService: VehicleTypeService) {}

  @HttpCode(HttpStatus.CREATED)
  @Post()
  create(@Body() createVehicleTypeDto: CreateVehicleTypeDto) {
    return this.vehicleTypeService.create(createVehicleTypeDto);
  }

  @Get()
  findAll(@Query() queryParams: VehicleTypeFilterDto) {
    return this.vehicleTypeService.findAll(queryParams);
  }

  @ApiNotFoundResponse()
  @Get(':vehicleTypeId')
  findOne(@Param('vehicleTypeId') vehicleTypeId: string) {
    return this.vehicleTypeService.findOne(+vehicleTypeId);
  }

  @Patch(':vehicleTypeId')
  update(
    @Param('vehicleTypeId') vehicleTypeId: string,
    @Body() updateVehicleTypeDto: UpdateVehicleTypeDto,
  ) {
    return this.vehicleTypeService.update(+vehicleTypeId, updateVehicleTypeDto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':vehicleTypeId')
  remove(@Param('vehicleTypeId') vehicleTypeId: string) {
    return this.vehicleTypeService.remove(+vehicleTypeId);
  }
}
