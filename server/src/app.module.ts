import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { SharedModule } from './shared/shared.module';
import { ConfigModule } from '@nestjs/config';
import { TransportationModule } from './transportation/transportation.module';
import { VehicleTypeModule } from './vehicle-type/vehicle-type.module';
import { MaterialModule } from './material/material.module';
import { ShipmentModule } from './shipment/shipment.module';

@Module({
  imports: [
    DatabaseModule,
    SharedModule,
    ConfigModule.forRoot({ isGlobal: true }),
    TransportationModule,
    VehicleTypeModule,
    MaterialModule,
    ShipmentModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
