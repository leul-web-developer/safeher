import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { SessionGuard } from '../auth/auth.guard.js';
import type { AuthenticatedRequest } from '../auth/auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { ContactMessageDto, CreateVentureDto } from './platform.dto.js';
import { PlatformService } from './platform.service.js';

@Controller()
export class PlatformController {
  constructor(private readonly platform: PlatformService) {}

  @Post('contact')
  contact(@Body() dto: ContactMessageDto) {
    return this.platform.contact(dto);
  }

  @Get('communities')
  @UseGuards(SessionGuard)
  communities(@Req() request: AuthenticatedRequest) {
    return this.platform.communities(request.user.id);
  }

  @Post('communities/:id/join')
  @UseGuards(SessionGuard)
  joinCommunity(@Req() request: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.platform.joinCommunity(request.user.id, id);
  }

  @Get('opportunities')
  @UseGuards(SessionGuard)
  opportunities(@Req() request: AuthenticatedRequest) {
    return this.platform.opportunities(request.user.id);
  }

  @Post('opportunities/:id/save')
  @UseGuards(SessionGuard)
  saveOpportunity(@Req() request: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.platform.saveOpportunity(request.user.id, id);
  }

  @Delete('opportunities/:id/save')
  @UseGuards(SessionGuard)
  unsaveOpportunity(@Req() request: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.platform.unsaveOpportunity(request.user.id, id);
  }

  @Get('academy/paths')
  @UseGuards(SessionGuard)
  academyPaths(@Req() request: AuthenticatedRequest) {
    return this.platform.academyPaths(request.user.id);
  }

  @Post('academy/paths/:id/progress')
  @UseGuards(SessionGuard)
  advancePath(@Req() request: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.platform.advancePath(request.user.id, id);
  }

  @Get('ventures')
  @UseGuards(SessionGuard)
  ventures(@Req() request: AuthenticatedRequest) {
    return this.platform.ventures(request.user.id);
  }

  @Post('ventures')
  @UseGuards(SessionGuard)
  createVenture(@Req() request: AuthenticatedRequest, @Body() dto: CreateVentureDto) {
    return this.platform.createVenture(request.user.id, dto);
  }

  @Get('institutions/summary')
  @UseGuards(SessionGuard, RolesGuard)
  @Roles('UNIVERSITY_ADMIN', 'MINISTRY_ADMIN')
  institutionalSummary() {
    return this.platform.institutionalSummary();
  }
}
