import { Module } from '@nestjs/common';
import { HalaqaController } from './halaqa.controller';
import { HalaqaService } from './halaqa.service';

@Module({
  controllers: [HalaqaController],
  providers: [HalaqaService],
})
export class HalaqaModule {}
