import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ResultPageComponent } from './pages/result-page/result-page.component';
import { jobExistsGuard } from '@core/guards/job-exists.guard';

const routes: Routes = [
  { path: ':jobId', component: ResultPageComponent, canActivate: [jobExistsGuard] },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ResultRoutingModule {}
