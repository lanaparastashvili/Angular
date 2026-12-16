import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly router = inject(Router);
  readonly menuOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  openCart(): void {
    if (!this.cart.openDrawer()) {
      void this.router.navigate(['/sign-in'], { queryParams: { returnUrl: this.router.url } });
    }
  }

  logout(): void {
    this.cart.clear();
    this.auth.logout();
    this.menuOpen.set(false);
    this.router.navigate(['/']);
  }
}
