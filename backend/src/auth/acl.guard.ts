import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ACLS_KEY, ROLE_KEY } from 'src/utils/constants';
import { IRequestWithUser } from 'src/utils/types';

@Injectable()
export class AclGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredAcls =
      this.reflector.getAllAndOverride<string[]>(ACLS_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    const requiredRole =
      this.reflector.getAllAndOverride<string[]>(ROLE_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    if (requiredAcls.length === 0 && requiredRole.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest() as IRequestWithUser;

    const missingAcls = requiredAcls.filter((acl) => !user.acls.includes(acl));

    return (
      (requiredAcls.length > 0 && missingAcls.length === 0) ||
      requiredRole.includes(user.role)
    );
  }
}
