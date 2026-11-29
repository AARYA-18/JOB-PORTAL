
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth';
import { ApplicationService } from '../../services/application';

interface Job {
  job_id: number;
  recruiter_id: number;
  job_title: string;
  description: string;
  skills: string;
  qualification: string | null;
  experience: string | null;
  location: string | null;
  salary: number | string | null;
  employment_type: string;
  posted_date: string;
}

interface JobsResponse {
  success: boolean;
  count: number;
  jobs: Job[];
}

@Component({
  selector: 'app-job-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './job-search.html',
  styleUrl: './job-search.css'
})
export class JobSearch implements OnInit {
  jobs: Job[] = [];
  filteredJobs: Job[] = [];

  searchTerm = '';
  locationFilter = '';
  loading = false;
  errorMessage = '';

  applyingJobId: number | null = null;
  applicationMessage = '';
  applicationError = '';
  private applicationMessages: Record<number, string> = {};
  private applicationErrors: Record<number, string> = {};

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private applicationService: ApplicationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
  console.log('JobSearch component initialized');
  this.loadJobs();
}

  loadJobs(): void {
    console.log('loadJobs called');
  this.loading = true;
  this.errorMessage = '';

  this.http
    .get<JobsResponse>('http://localhost:5000/api/jobs')
    .subscribe({
      next: (response) => {
  console.log('Jobs API response:', response);

  this.jobs = response.jobs || [];
  this.applyFilters();
  this.loading = false;
  this.cdr.detectChanges();

},
      error: (error) => {
        console.error('Load jobs error:', error);
        this.errorMessage = 'Unable to load jobs. Please try again.';
        this.loading = false;
      }
    });
}

  applyFilters(): void {
    const term = this.searchTerm.trim().toLowerCase();
    const location = this.locationFilter.trim().toLowerCase();

    this.filteredJobs = this.jobs.filter((job) => {
      const matchesTerm =
        !term ||
        job.job_title.toLowerCase().includes(term) ||
        job.skills.toLowerCase().includes(term) ||
        job.description.toLowerCase().includes(term);

      const matchesLocation =
        !location ||
        (job.location || '').toLowerCase().includes(location);

      return matchesTerm && matchesLocation;
    });
  }

  applyForJob(job: Job): void {
    this.applicationMessage = '';
    this.applicationError = '';
    this.applicationMessages[job.job_id] = '';
    this.applicationErrors[job.job_id] = '';

    const user = this.authService.getCurrentUser();

    if (!user) {
      this.applicationErrors[job.job_id] =
        'Please log in before applying for a job.';
      return;
    }

    if (user.role !== 'JOB_SEEKER') {
      this.applicationErrors[job.job_id] =
        'Only job seekers can apply for jobs.';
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
          error.error?.message ||
          'Unable to submit your application. Please try again.';
        this.applyingJobId = null;
         this.cdr.detectChanges();
      }
    });
  }

  getApplicationMessage(jobId: number): string {
    return this.applicationMessages[jobId] || '';
  }

  getApplicationError(jobId: number): string {
    return this.applicationErrors[jobId] || '';
  }
}
