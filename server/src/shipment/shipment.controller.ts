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
import { ShipmentService } from './shipment.service';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentDto } from './dto/update-shipment.dto';
import { ShipmentFilterDto } from './dto/shipment.dto';
import { ApiNotFoundResponse } from '@nestjs/swagger';

@Controller('shipments')
export class ShipmentController {
  constructor(private readonly shipmentService: ShipmentService) {}

  @HttpCode(HttpStatus.CREATED)
  @Post()
  create(@Body() createShipmentDto: CreateShipmentDto) {
    return this.shipmentService.create(createShipmentDto);
  }

  @Get()
  findAll(@Query() queryParams: ShipmentFilterDto) {
    return this.shipmentService.findAll(queryParams);
  }

  @ApiNotFoundResponse()
  @Get(':shipmentId')
  findOne(@Param('shipmentId') shipmentId: string) {
    return this.shipmentService.findOne(+shipmentId);
  }

  @Patch(':shipmentId')
  update(
    @Param('shipmentId') shipmentId: string,
    @Body() updateShipmentDto: UpdateShipmentDto,
  ) {
    return this.shipmentService.update(+shipmentId, updateShipmentDto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':shipmentId')
  remove(@Param('shipmentId') shipmentId: string) {
    return this.shipmentService.remove(+shipmentId);
  }
}
