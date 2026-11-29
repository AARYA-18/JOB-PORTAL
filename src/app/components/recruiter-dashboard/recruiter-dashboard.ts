import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-recruiter-dashboard',
  standalone: true,
  imports: [
    RouterLink
  ],
  templateUrl: './recruiter-dashboard.html',
  styleUrl: './recruiter-dashboard.css'
})
export class RecruiterDashboard {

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