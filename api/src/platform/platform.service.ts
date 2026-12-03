import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ContactMessageDto, CreateVentureDto } from './platform.dto.js';

@Injectable()
export class PlatformService {
  constructor(private readonly prisma: PrismaService) {}

  async communities(userId: string) {
    const records = await this.prisma.community.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { members: true } },
        members: { where: { userId }, select: { id: true } },
      },
    });
    return records.map(({ _count, members, ...community }) => ({
      ...community,
      memberCount: _count.members,
      joined: members.length > 0,
    }));
  }

  async joinCommunity(userId: string, communityId: string) {
    const community = await this.prisma.community.findUnique({ where: { id: communityId }, select: { id: true } });
    if (!community) throw new NotFoundException('Community not found.');
    await this.prisma.communityMember.upsert({
      where: { userId_communityId: { userId, communityId } },
      create: { userId, communityId },
      update: {},
    });
    return { joined: true };
  }

  async opportunities(userId: string) {
    const records = await this.prisma.opportunity.findMany({
      orderBy: [{ deadline: 'asc' }, { createdAt: 'desc' }],
      include: { saves: { where: { userId }, select: { id: true } } },
    });
    return records.map(({ saves, ...opportunity }) => ({ ...opportunity, saved: saves.length > 0 }));
  }

  async saveOpportunity(userId: string, opportunityId: string) {
    const opportunity = await this.prisma.opportunity.findUnique({ where: { id: opportunityId }, select: { id: true } });
    if (!opportunity) throw new NotFoundException('Opportunity not found.');
    await this.prisma.opportunitySave.upsert({
      where: { userId_opportunityId: { userId, opportunityId } },
      create: { userId, opportunityId },
      update: {},
    });
    return { saved: true };
  }

  async unsaveOpportunity(userId: string, opportunityId: string) {
    await this.prisma.opportunitySave.deleteMany({ where: { userId, opportunityId } });
    return { saved: false };
  }

  async academyPaths(userId: string) {
    const records = await this.prisma.academyPath.findMany({
      orderBy: { title: 'asc' },
      include: { progress: { where: { userId }, select: { percent: true } } },
    });
    return records.map(({ progress, ...path }) => ({ ...path, progress: progress[0]?.percent ?? 0 }));
  }

  async advancePath(userId: string, pathId: string) {
    const path = await this.prisma.academyPath.findUnique({ where: { id: pathId }, select: { id: true } });
    if (!path) throw new NotFoundException('Learning path not found.');
    const current = await this.prisma.academyProgress.findUnique({
      where: { userId_pathId: { userId, pathId } },
      select: { percent: true },
    });
    const percent = Math.min(100, (current?.percent ?? 0) + 25);
    await this.prisma.academyProgress.upsert({
      where: { userId_pathId: { userId, pathId } },
      create: { userId, pathId, percent },
      update: { percent },
    });
    return { percent };
  }

  async ventures(userId: string) {
    return this.prisma.venture.findMany({
      where: { userId },
      select: { id: true, name: true, description: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createVenture(userId: string, dto: CreateVentureDto) {
    return this.prisma.venture.create({
      data: { userId, name: dto.name.trim(), description: dto.description.trim() },
      select: { id: true, name: true, description: true, createdAt: true },
    });
  }

  async contact(dto: ContactMessageDto) {
    const message = await this.prisma.contactMessage.create({
      data: { name: dto.name.trim(), email: dto.email.trim().toLowerCase(), message: dto.message.trim() },
      select: { id: true, createdAt: true },
    });
    return { received: true, ...message };
  }

  async institutionalSummary() {
    const [users, communities, memberships, opportunities, ventures] = await this.prisma.$transaction([
      this.prisma.user.count(),
      this.prisma.community.count(),
      this.prisma.communityMember.count(),
      this.prisma.opportunity.count(),
      this.prisma.venture.count(),
    ]);
    return { users, communities, memberships, opportunities, ventures };
  }
}
