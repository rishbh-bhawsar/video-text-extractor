import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { ProgressBarComponent } from './components/progress-bar/progress-bar.component';
import { TimestampPipe } from './pipes/timestamp.pipe';

@NgModule({
  declarations: [ProgressBarComponent, TimestampPipe],
  imports: [CommonModule, ReactiveFormsModule],
  exports: [CommonModule, ReactiveFormsModule, ProgressBarComponent, TimestampPipe],
})
export class SharedModule {}
