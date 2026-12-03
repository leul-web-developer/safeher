import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { AuthService } from './auth.service.js';
import { PublicUser } from './auth.dto.js';

export type AuthenticatedRequest = Request & {
  user: PublicUser;
  cookies?: Record<string, string>;
};

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = request.cookies?.safeher_session;
    if (!token) throw new UnauthorizedException();
    request.user = await this.authService.getSession(token);
    return true;
  }
}
