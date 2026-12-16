import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject, filter, takeUntil } from 'rxjs';
import { ExtractionJob } from '@core/models/job.model';
import { ExtractionService } from '@core/services/extraction.service';
import { JobStateService } from '@core/services/job-state.service';

@Component({
  selector: 'app-process-page',
  standalone: false,
  templateUrl: './process-page.component.html',
  styleUrls: ['./process-page.component.scss'],
})
export class ProcessPageComponent implements OnInit, OnDestroy {
  @Input() jobId!: string; // bound from the :jobId route param (bindToComponentInputs)

  job$!: Observable<ExtractionJob>;
  private destroy$ = new Subject<void>();

  constructor(
    private jobs: JobStateService,
    private extraction: ExtractionService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.job$ = this.jobs.select(this.jobId);

    this.job$
      .pipe(
        filter((j) => j.status === 'done'),
        takeUntil(this.destroy$)
      )
      .subscribe(() => this.router.navigate(['/result', this.jobId], { replaceUrl: true }));

    void this.extraction.run(this.jobId);
  }

  cancel(): void {
    this.extraction.cancel(this.jobId);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
