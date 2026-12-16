import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@shared/shared.module';
import { ProcessRoutingModule } from './process-routing.module';
import { ProcessPageComponent } from './pages/process-page/process-page.component';

@NgModule({
  declarations: [ProcessPageComponent],
  imports: [SharedModule, RouterModule, ProcessRoutingModule],
})
export class ProcessModule {}
