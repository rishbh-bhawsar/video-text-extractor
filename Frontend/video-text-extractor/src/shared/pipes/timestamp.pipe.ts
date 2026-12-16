import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'timestamp', standalone: false })
export class TimestampPipe implements PipeTransform {
  transform(ms: number): string {
    const total = Math.floor(ms / 1000);
    const h = Math.floor(total / 3600);
    const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
    const s = String(total % 60).padStart(2, '0');
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  }
}
