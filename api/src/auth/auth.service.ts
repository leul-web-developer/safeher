import { createHmac, randomBytes } from 'node:crypto';
import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { LoginDto, PublicUser, RegisterDto } from './auth.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

const SESSION_COOKIE = 'safeher_session';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

@Injectable()
export class AuthService {
  private readonly sessionSecret: string;

  constructor(private readonly prisma: PrismaService) {
    const secret = process.env.SESSION_SECRET;
    if (!secret || secret.length < 32) {
      throw new Error('SESSION_SECRET must contain at least 32 characters.');
    }
    this.sessionSecret = secret;
  }

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) throw new ConflictException('An account with this email already exists.');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email,
        name: dto.name.trim(),
        organization: dto.organization?.trim() || null,
        passwordHash,
      },
    });
    const session = await this.createSession(user.id);
    return { user: this.publicUser(user), ...session };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.trim().toLowerCase() } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }
    const session = await this.createSession(user.id);
    return { user: this.publicUser(user), ...session };
  }

  async logout(token: string | undefined) {
    if (token) {
      await this.prisma.authSession.deleteMany({ where: { tokenHash: this.hashToken(token) } });
    }
  }

  async getSession(token: string) {
    const session = await this.prisma.authSession.findUnique({
      where: { tokenHash: this.hashToken(token) },
      include: { user: true },
    });
    if (!session) throw new UnauthorizedException();
    if (session.expiresAt <= new Date()) {
      await this.prisma.authSession.delete({ where: { id: session.id } });
      throw new UnauthorizedException('Your session has expired. Please sign in again.');
    }
    return this.publicUser(session.user);
  }

  cookie(token: string, expiresAt: Date) {
    const maxAge = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    return `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure}`;
  }

  clearCookie() {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    return `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`;
  }

  private async createSession(userId: string) {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
    await this.prisma.authSession.create({
      data: { userId, tokenHash: this.hashToken(token), expiresAt },
    });
    return { token, expiresAt };
  }

  private hashToken(token: string) {
    return createHmac('sha256', this.sessionSecret).update(token).digest('hex');
  }

  private publicUser(user: User): PublicUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      organization: user.organization,
      role: user.role,
    };
  }
}
