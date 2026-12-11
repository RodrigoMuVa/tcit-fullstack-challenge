import { Module } from '@nestjs/common';
import { parseDatabaseUrl } from '../../config/environment';
import { PrismaService } from './prisma.service';

@Module({
  providers: [
    {
      provide: PrismaService,
      useFactory: () =>
        new PrismaService(parseDatabaseUrl(process.env.DATABASE_URL).href),
    },
  ],
  exports: [PrismaService],
})
export class PrismaModule {}
