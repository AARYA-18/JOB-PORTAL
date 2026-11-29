
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth';

interface RecruiterApplication {
  application_id: number;
  job_id: number;
  candidate_id: number;
  application_date: string;
  status: string;
  job_title: string;
  company_name: string | null;
  candidate_name: string;
  candidate_email: string;
}

interface RecruiterApplicationsResponse {
  success: boolean;
  count: number;
  applications: RecruiterApplication[];
}

@Component({
  selector: 'app-recruiter-applications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recruiter-applications.html',
  styleUrl: './recruiter-applications.css'
})
export class RecruiterApplications implements OnInit {
  applications: RecruiterApplication[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    const user = this.authService.getCurrentUser();

    if (!user) {
      this.errorMessage = 'Please log in to view applications.';
      return;
    }

    if (user.role !== 'RECRUITER') {
      this.errorMessage = 'Only recruiters can view these applications.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const token = this.authService.getToken();

    if (!token) {
      this.errorMessage = 'Your session has expired. Please log in again.';
      return;
    }


    this.http.get<RecruiterApplicationsResponse>(
      'http://localhost:5000/api/applications/recruiter/me',
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    ).subscribe({
      next: (response) => {
        this.applications = response.applications || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Load recruiter applications error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load applications.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }



updateStatus(application: RecruiterApplication, newStatus: string): void {
  const allowedStatuses = [
    'APPLIED',
    'SHORTLISTED',
    'REJECTED',
    'HIRED'
  ];

  if (!allowedStatuses.includes(newStatus)) {
    return;
  }

  const token = this.authService.getToken();

  if (!token) {
    alert('Your session has expired. Please log in again.');
    return;
  }

  const previousStatus = application.status;

  this.http.put<{
    success: boolean;
    message: string;
    application: {
      application_id: number;
      status: string;
    };
  }>(
    `http://localhost:5000/api/applications/${application.application_id}/status`,
    { status: newStatus },
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  ).subscribe({
    next: (response) => {
      if (response.success) {
        application.status = response.application.status;
        this.cdr.detectChanges();
        alert('Application status updated successfully!');
      }
    },
    error: (error) => {
  console.error('Update application status error:', error);
  console.error('Server response:', error.error);
  console.error('HTTP status:', error.status);

  application.status = previousStatus;
  this.cdr.detectChanges();

  alert(
    error.error?.message ||
    `Request failed with HTTP status ${error.status}. Check the browser console.`
  );
}
  });
}




}
