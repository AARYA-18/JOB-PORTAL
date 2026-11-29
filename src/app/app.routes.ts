import { Routes } from '@angular/router';

import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { SeekerDashboard } from './components/seeker-dashboard/seeker-dashboard';
import { SeekerProfile } from './components/seeker-profile/seeker-profile';
import { JobSearch } from './components/job-search/job-search';
import { Applications } from './components/applications/applications';
import { Recommendations } from './components/recommendations/recommendations';
import { PostJob } from './components/post-job/post-job';
import { RecruiterDashboard } from './components/recruiter-dashboard/recruiter-dashboard';
import { RecruiterApplications } from './components/recruiter-applications/recruiter-applications';
import { Admin } from './components/admin/admin';
import { authGuard } from './guards/auth-guard';
import { Home } from './components/home/home';
import { RecruiterJobs } from './components/recruiter-jobs/recruiter-jobs';
import { CompanyProfile } from './components/company-profile/company-profile';

export const routes: Routes = [

  {
    path: '',
    component: Home
  },

  {
    path: 'login',
    component: Login
  },

  {
    path: 'register',
    component: Register
  },

  {
    path: 'seeker',
    component: SeekerDashboard,
    canActivate: [authGuard]
  },

  {
    path: 'seeker/profile',
    component: SeekerProfile,
    canActivate: [authGuard]
  },

  {
    path: 'jobs',
    component: JobSearch
  },

  {
    path: 'seeker/applications',
    component: Applications
  },

  {
  path: 'recruiter/jobs',
  component: RecruiterJobs,
  canActivate: [authGuard]
  },

  {
    path: 'recommendations',
    component: Recommendations
  },

  {
    path: 'recruiter',
    component: RecruiterDashboard,
    canActivate: [authGuard]
  },

  {
  path: 'recruiter/applications',
  component: RecruiterApplications,
  canActivate: [authGuard]
  },

  {
  path: 'recruiter/company',
  component: CompanyProfile,
  canActivate: [authGuard]
  },
   
  {
    path: 'recruiter/post-job',
    component: PostJob
  },

  {
    path: 'admin',
    component: Admin,
    canActivate: [authGuard]
  }

];