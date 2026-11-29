
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApplicationService, MyApplication } from '../../services/application';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-applications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './applications.html',
  styleUrl: './applications.css'
})
export class Applications implements OnInit {
  applications: MyApplication[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private applicationService: ApplicationService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    const user = this.authService.getCurrentUser();

    if (!user) {
      this.errorMessage = 'Please log in to view your applications.';
      return;
    }

    if (user.role !== 'JOB_SEEKER') {
      this.errorMessage = 'Only job seekers can view their applications.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.applicationService.getMyApplications().subscribe({
      next: (response) => {
        this.applications = response.applications || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Load applications error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load your applications.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
