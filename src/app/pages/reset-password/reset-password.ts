import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.html',
  styleUrl: '../sign-in/sign-in.css',
})
export class ResetPasswordComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly form = new FormBuilder().nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
  });
  message = '';
  error = '';

  submit(): void {
    this.message = '';
    this.error = '';
    if (this.form.invalid) {
      this.error = 'Enter your registered email and a new password.';
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const result = this.auth.resetPassword(value.email, value.newPassword);
    if (!result.ok) {
      this.error = result.message;
      return;
    }
    this.message = result.message;
    window.setTimeout(() => this.router.navigate(['/sign-in']), 1200);
  }
}
