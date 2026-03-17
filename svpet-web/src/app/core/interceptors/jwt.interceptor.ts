import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

let refreshEmAndamento = false;

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);

  const reqComToken = adicionarToken(req, auth.getAccessToken());

  return next(reqComToken).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || refreshEmAndamento) {
        return throwError(() => error);
      }

      const refreshToken = auth.getRefreshToken();
      if (!refreshToken) {
        auth.logout();
        return throwError(() => error);
      }

      refreshEmAndamento = true;

      return auth.refresh().pipe(
        switchMap(res => {
          refreshEmAndamento = false;
          const reqRetentada = adicionarToken(req, res.accessToken);
          return next(reqRetentada);
        }),
        catchError(err => {
          refreshEmAndamento = false;
          auth.logout();
          return throwError(() => err);
        })
      );
    })
  );
};

function adicionarToken(req: HttpRequest<unknown>, token: string | null) {
  if (!token) return req;
  return req.clone({
    setHeaders: { Authorization: `Bearer ${token}` }
  });
}
