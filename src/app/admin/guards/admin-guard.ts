import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../../services/auth/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const isAdmin = authService.isAdmin();
  const isLoggedIn = authService.checkAuth();

  console.log('Guard Check - IsAdmin:', isAdmin);

  if (isLoggedIn && isAdmin) {
    return true;
  }

  if (isLoggedIn && !isAdmin) {
    alert('Sorry! This page is for admins only.');
    router.navigate(['/']);
    return false;
  }

  router.navigate(['/login']);
  return false;
};
