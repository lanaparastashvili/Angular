import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { AuthShellComponent } from '../../components/auth-shell/auth-shell';

@Component({
  selector: 'app-sign-in',
  imports: [ReactiveFormsModule, RouterLink, AuthShellComponent],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.css',
})
export class SignInComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly form = new FormBuilder().nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
  error = '';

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
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/';
    this.router.navigateByUrl(returnUrl);
  }
}
