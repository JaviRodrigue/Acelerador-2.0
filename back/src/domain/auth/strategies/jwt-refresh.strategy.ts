import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../../user/user/user.service';
import { AuthenticatedUser } from '../interfaces/authenticated-user.interface';
import { RefreshJwtPayload } from '../interfaces/refresh-jwt-payload.interface';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(private readonly userService: UserService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        process.env.JWT_REFRESH_SECRET ??
        process.env.JWT_SECRET ??
        'dev-secret-change-me',
    });
  }

  async validate(payload: RefreshJwtPayload): Promise<AuthenticatedUser> {
    const user = await this.userService.findOne(payload.sub);

    if (!user || !user.active) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const roles = user.userRoles?.map((userRole) => userRole.role.name) ?? [];

    return {
      id: user.id,
      email: user.email,
      roles,
    };
  }
}
