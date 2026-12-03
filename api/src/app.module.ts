import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { PlatformModule } from './platform/platform.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AppController } from './app.controller.js';

@Module({
  imports: [PrismaModule, AuthModule, PlatformModule],
  controllers: [AppController],
})
export class AppModule {}
