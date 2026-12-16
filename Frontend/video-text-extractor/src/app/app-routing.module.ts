import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { jobExistsGuard } from '../core/guards/job-exists.guard';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'upload' },
  {
    path: 'upload',
    loadChildren: () => import('../features/upload/upload.module').then((m) => m.UploadModule),
  },
  {
    path: 'process',
    loadChildren: () => import('../features/process/process.module').then((m) => m.ProcessModule),
  },
  {
    path: 'result',
    loadChildren: () => import('../features/result/result.module').then((m) => m.ResultModule),
  },
  { path: '**', redirectTo: 'upload' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { bindToComponentInputs: true })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
