import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let module: TestingModule;
  const prismaMock = {
    user: { findUnique: vi.fn(), create: vi.fn() },
    authSession: { create: vi.fn(), deleteMany: vi.fn() },
  };

  beforeEach(async () => {
    process.env.SESSION_SECRET = 'test-secret-with-at-least-thirty-two-characters';
    prismaMock.user.findUnique.mockReset().mockResolvedValue(null);
    prismaMock.user.create.mockReset().mockResolvedValue({
      id: 'f4de03c6-f080-4b79-bcce-2a7f51b86eaf',
      email: 'member@example.org',
      name: 'Test Member',
      organization: null,
      passwordHash: '$2b$12$hashed-password',
      role: UserRole.STUDENT,
      createdAt: new Date(),
    });
    prismaMock.authSession.create.mockReset().mockResolvedValue({});
    module = await Test.createTestingModule({
      providers: [AuthService, { provide: PrismaService, useValue: prismaMock }],
    }).compile();
    service = module.get(AuthService);
  });

  afterEach(async () => {
    await module.close();
  });

  it('normalizes email, hashes passwords, and persists only a one-way session token hash', async () => {
    const result = await service.register({
      name: ' Test Member ',
      email: ' MEMBER@EXAMPLE.ORG ',
      password: 'a sufficiently long password',
      acknowledgeDemo: true,
    });

    expect(prismaMock.user.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ email: 'member@example.org', name: 'Test Member' }),
    }));
    const createUser = prismaMock.user.create.mock.calls[0][0];
    expect(await bcrypt.compare('a sufficiently long password', createUser.data.passwordHash)).toBe(true);
    expect(result.user).not.toHaveProperty('passwordHash');
    const createSession = prismaMock.authSession.create.mock.calls[0][0];
    expect(createSession.data.tokenHash).not.toBe(result.token);
    expect(createSession.data.tokenHash).toHaveLength(64);
  });

  it('rejects duplicate email addresses before creating an account', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: 'existing-id' });

    await expect(service.register({
      name: 'Test Member',
      email: 'member@example.org',
      password: 'a sufficiently long password',
      acknowledgeDemo: true,
    })).rejects.toBeInstanceOf(ConflictException);
    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });
});
