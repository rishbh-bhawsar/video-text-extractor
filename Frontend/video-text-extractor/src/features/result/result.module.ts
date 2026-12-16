import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '@shared/shared.module';
import { ResultRoutingModule } from './result-routing.module';
import { ResultPageComponent } from './pages/result-page/result-page.component';

@NgModule({
  declarations: [ResultPageComponent],
  imports: [SharedModule, RouterModule, ResultRoutingModule],
})
export class ResultModule {}
