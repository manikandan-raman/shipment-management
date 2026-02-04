import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  HttpCode,
  Query,
} from '@nestjs/common';
import { TransportationService } from './transportation.service';
import { CreateTransportationDto } from './dto/create-transportation.dto';
import { UpdateTransportationDto } from './dto/update-transportation.dto';
import {
  ApiBody,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  TransportationDto,
  TransportationFilterDto,
} from './dto/transportation.dto';

@ApiTags('Transportation')
@Controller('transportations')
export class TransportationController {
  constructor(private readonly transportationService: TransportationService) {}

  @ApiBody({ type: CreateTransportationDto })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  create(@Body() createTransportationDto: CreateTransportationDto) {
    return this.transportationService.create(createTransportationDto);
  }

  @ApiOkResponse({ type: [TransportationDto] })
  @Get()
  findAll(@Query() queryParams: TransportationFilterDto) {
    return this.transportationService.findAll(queryParams);
  }

  @ApiOkResponse({ type: TransportationDto })
  @ApiNotFoundResponse()
  @Get(':transportation_id')
  findOne(@Param('transportation_id') transportation_id: string) {
    return this.transportationService.findOne(+transportation_id);
  }

  @Patch(':transportation_id')
  update(
    @Param('transportation_id') transportation_id: string,
    @Body() updateTransportationDto: UpdateTransportationDto,
  ) {
    return this.transportationService.update(
      +transportation_id,
      updateTransportationDto,
    );
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':transportation_id')
  remove(@Param('transportation_id') transportation_id: string) {
    return this.transportationService.remove(+transportation_id);
  }
}
