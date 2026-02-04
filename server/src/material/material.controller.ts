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
import { MaterialService } from './material.service';
import { CreateMaterialDto } from './dto/create-material.dto';
import { UpdateMaterialDto } from './dto/update-material.dto';
import { MaterialFilterDto } from './dto/material.dto';
import { ApiNotFoundResponse } from '@nestjs/swagger';

@Controller('materials')
export class MaterialController {
  constructor(private readonly materialService: MaterialService) {}

  @HttpCode(HttpStatus.CREATED)
  @Post()
  create(@Body() createMaterialDto: CreateMaterialDto) {
    return this.materialService.create(createMaterialDto);
  }

  @Get()
  findAll(@Query() queryParams: MaterialFilterDto) {
    return this.materialService.findAll(queryParams);
  }

  @ApiNotFoundResponse()
  @Get(':materialId')
  findOne(@Param('materialId') materialId: string) {
    return this.materialService.findOne(+materialId);
  }

  @Patch(':materialId')
  update(
    @Param('materialId') materialId: string,
    @Body() updateMaterialDto: UpdateMaterialDto,
  ) {
    return this.materialService.update(+materialId, updateMaterialDto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':materialId')
  remove(@Param('materialId') materialId: string) {
    return this.materialService.remove(+materialId);
  }
}
