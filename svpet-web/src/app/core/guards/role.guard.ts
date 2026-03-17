import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const rolesPermitidas: string[] = route.data['roles'] ?? [];
  const perfilUsuario = auth.getPerfil();

  if (perfilUsuario && rolesPermitidas.includes(perfilUsuario)) {
    return true;
  }

  return router.createUrlTree(['/autenticacao/login']);
};
