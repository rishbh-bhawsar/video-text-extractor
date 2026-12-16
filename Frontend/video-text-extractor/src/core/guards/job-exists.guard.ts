import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { JobStateService } from '../services/job-state.service';

export const jobExistsGuard: CanActivateFn = (route) => {
  const jobs = inject(JobStateService);
  const router = inject(Router);
  return jobs.has(route.paramMap.get('jobId') ?? '') || router.createUrlTree(['/upload']);
};
