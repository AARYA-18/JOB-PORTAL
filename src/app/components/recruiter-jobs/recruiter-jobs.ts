
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

interface RecruiterJob {
  job_id: number;
  company_name: string | null;
  job_title: string;
  description: string;
  skills: string;
  qualification: string | null;
  experience: string | null;
  location: string | null;
  salary: string | number | null;
  employment_type: string;
  posted_date: string;
}

interface MyJobsResponse {
  success: boolean;
  count: number;
  jobs: RecruiterJob[];
}

@Component({
  selector: 'app-recruiter-jobs',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './recruiter-jobs.html',
  styleUrl: './recruiter-jobs.css'
})
export class RecruiterJobs implements OnInit {
  jobs: RecruiterJob[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    const token = this.authService.getToken();

    if (!token) {
      this.errorMessage = 'Please log in to view your jobs.';
      return;
    }

    if (this.authService.getRole() !== 'RECRUITER') {
      this.errorMessage = 'Only recruiters can view this page.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.http.get<MyJobsResponse>(
      'http://localhost:5000/api/jobs/my-jobs',
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    ).subscribe({
      next: (response) => {
        this.jobs = response.jobs || [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Load recruiter jobs error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load your jobs.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
