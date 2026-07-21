import { Module } from '@nestjs/common';
import { JwtModule, type JwtModuleOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Edition } from '../edition/edition/entities/edition.entity';
import { EditionParticipant } from '../edition/edition_participant/entities/edition_participant.entity';
import { OrganizationMember } from '../organization/organization_member/entities/organization_member.entity';
import { Role } from '../user/role/entities/role.entity';
import { UserModule } from '../user/user/user.module';
import { UserRole } from '../user/user_role/entities/user_role.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtRefreshStrategy } from './strategies/jwt-refresh.strategy';

type JwtExpiresIn = NonNullable<JwtModuleOptions['signOptions']>['expiresIn'];

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
      signOptions: {
        expiresIn: (process.env.JWT_EXPIRES_IN ?? '1d') as JwtExpiresIn,
      },
    }),
    TypeOrmModule.forFeature([Role, UserRole, EditionParticipant, OrganizationMember, Edition]),
    UserModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, JwtRefreshStrategy],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
