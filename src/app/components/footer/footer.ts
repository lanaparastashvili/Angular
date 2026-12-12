import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class FooterComponent {
  readonly newsletter = new FormBuilder().nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });
  subscribed = false;

  subscribe(): void {
    if (this.newsletter.valid) {
      this.subscribed = true;
      this.newsletter.reset();
    }
  }
}
