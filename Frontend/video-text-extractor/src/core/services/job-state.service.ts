import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ExtractionJob } from '../models/job.model';

@Injectable({ providedIn: 'root' })
export class JobStateService {
  private jobs = new Map<string, BehaviorSubject<ExtractionJob>>();

  has(id: string): boolean {
    return this.jobs.has(id);
  }

  create(job: ExtractionJob): void {
    this.jobs.set(job.id, new BehaviorSubject(job));
  }

  get(id: string): ExtractionJob {
    return this.subject(id).value;
  }

  select(id: string): Observable<ExtractionJob> {
    return this.subject(id).asObservable();
  }

  update(id: string, patch: Partial<ExtractionJob>): void {
    const s = this.subject(id);
    s.next({ ...s.value, ...patch });
  }

  private subject(id: string): BehaviorSubject<ExtractionJob> {
    const s = this.jobs.get(id);
    if (!s) {
      throw new Error(`Job ${id} not found`);
    }
    return s;
  }
}
