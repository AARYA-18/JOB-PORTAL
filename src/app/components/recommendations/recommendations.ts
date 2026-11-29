
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { ApplicationService } from '../../services/application';

interface RecommendedJob {
  job_id: number;
  company_name: string | null;
  job_title: string;
  description: string;
  skills: string;
  qualification: string | null;
  experience: string | null;
  location: string | null;
  salary: number | string | null;
  employment_type: string;
  posted_date: string;
  match_percentage: number;
  matched_skills: string[];
}

interface RecommendationsResponse {
  success: boolean;
  message?: string;
  count?: number;
  jobs: RecommendedJob[];
}

@Component({
  selector: 'app-recommendations',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recommendations.html',
  styleUrl: './recommendations.css'
})
export class Recommendations implements OnInit {
  jobs: RecommendedJob[] = [];
  loading = false;
  errorMessage = '';
  infoMessage = '';
  applyingJobId: number | null = null;
  applicationMessages: Record<number, string> = {};
  applicationErrors: Record<number, string> = {};

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private applicationService: ApplicationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRecommendations();
  }

  loadRecommendations(): void {
    const token = this.authService.getToken();

    if (!token) {
      this.errorMessage = 'Please log in to view job recommendations.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.infoMessage = '';

    this.http.get<RecommendationsResponse>(
      'http://localhost:5000/api/jobs/recommended',
      { headers: { Authorization: `Bearer ${token}` } }
    ).subscribe({
      next: (response) => {
        this.jobs = response.jobs || [];
        this.infoMessage = response.message || '';
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Load recommendations error:', error);
        this.errorMessage =
          error.error?.message || 'Unable to load job recommendations.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  applyForJob(job: RecommendedJob): void {
    this.applicationMessages[job.job_id] = '';
    this.applicationErrors[job.job_id] = '';

    const user = this.authService.getCurrentUser();

    if (!user || user.role !== 'JOB_SEEKER') {
      this.applicationErrors[job.job_id] =
        'Please log in with a job seeker account to apply.';
      return;
    }

    this.applyingJobId = job.job_id;

    this.applicationService.applyForJob(
      job.job_id,
      user.user_id
    ).subscribe({
      next: (response) => {
        this.applicationMessages[job.job_id] =
          response.message || 'Application submitted successfully.';
        this.applyingJobId = null;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.applicationErrors[job.job_id] =
          error.error?.message || 'Unable to submit your application.';
        this.applyingJobId = null;
        this.cdr.detectChanges();
      }
    });
  }
}
