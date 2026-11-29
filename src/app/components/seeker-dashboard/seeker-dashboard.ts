import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-seeker-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink
  ],
  templateUrl: './seeker-dashboard.html',
  styleUrl: './seeker-dashboard.css'
})
export class SeekerDashboard {

  user;

  constructor(
    private authService: AuthService
  ) {
    this.user =
      this.authService.getCurrentUser();
  }

  logout(): void {
    this.authService.logout();

    window.location.href = '/login';
  }
}