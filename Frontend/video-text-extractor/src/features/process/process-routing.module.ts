import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProcessPageComponent } from './pages/process-page/process-page.component';
import { jobExistsGuard } from '@core/guards/job-exists.guard';

const routes: Routes = [
  { path: ':jobId', component: ProcessPageComponent, canActivate: [jobExistsGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProcessRoutingModule {}
