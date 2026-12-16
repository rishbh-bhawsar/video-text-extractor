import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  standalone: false,
  templateUrl: './progress-bar.component.html',
  styleUrls: ['./progress-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressBarComponent {
  @Input() current = 0;
  @Input() total = 0;
  @Input() label = '';

  get percent(): number {
    return this.total > 0 ? Math.round((this.current / this.total) * 100) : 0;
  }
}
