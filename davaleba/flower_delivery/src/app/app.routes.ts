import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((m) => m.HomeComponent) },
  {
    path: 'shop/category/:category',
    loadComponent: () => import('./pages/category/category').then((m) => m.CategoryComponent),
  },
  { path: 'sign-in', loadComponent: () => import('./pages/sign-in/sign-in').then((m) => m.SignInComponent) },
  { path: 'sign-up', loadComponent: () => import('./pages/sign-up/sign-up').then((m) => m.SignUpComponent) },
  {
    path: 'reset-password',
    loadComponent: () => import('./pages/reset-password/reset-password').then((m) => m.ResetPasswordComponent),
  },
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/checkout/checkout').then((m) => m.CheckoutComponent),
  },
  { path: '**', redirectTo: '' },
];
