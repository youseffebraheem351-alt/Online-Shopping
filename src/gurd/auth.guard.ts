import { ActivatedRouteSnapshot, CanActivate, Router } from '@angular/router';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class authGuard implements CanActivate {

  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token === 'true') {
        return true;
      } else {
        // A route can send a guest somewhere other than login (the product page sends them to sign up).
        this.router.navigateByUrl((route.data?.['redirectTo'] as string) || '/login');
        return false;
      }
    }

    // لو مش في المتصفح (مثلاً SSR)، أمنع الوصول
    return false;
  }
}
