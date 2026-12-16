import { DOCUMENT } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { AuthShellComponent } from '../../components/auth-shell/auth-shell';

@Component({
  selector: 'app-sign-in',
  imports: [ReactiveFormsModule, RouterLink, AuthShellComponent],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.css',
})
export class SignInComponent implements OnInit, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private originalBodyOverflow = '';
  private readonly auth = inject(AuthService);
  private readonly cart = inject(CartService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
  readonly form = new FormBuilder().nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
  error = '';

  ngOnInit(): void {
    this.originalBodyOverflow = this.document.body.style.overflow;
    this.document.body.style.overflow = 'hidden';
  }

  ngOnDestroy(): void {
    this.document.body.style.overflow = this.originalBodyOverflow;
  }

  close(): void {
    this.cart.cancelPendingAdd();
    this.router.navigateByUrl('/');
  }

  notifySocialProvider(provider: string): void {
    this.error = `${provider} sign-in is unavailable in this demo. Please use your email and password.`;
  }

  submit(): void {
    this.error = '';
    if (this.form.invalid) {
      this.error = 'Enter a valid email and password.';
      this.form.markAllAsTouched();
      return;
    }
    const result = this.auth.login(this.form.controls.email.value, this.form.controls.password.value);
    if (!result.ok) {
      this.error = result.message;
      return;
    }
    this.cart.completePendingAdd();
    const requestedUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const returnUrl = requestedUrl?.startsWith('/') &&
      !requestedUrl.startsWith('//') &&
      !requestedUrl.includes('\\')
      ? requestedUrl
      : '/';
    this.router.navigateByUrl(returnUrl);
  }
}
