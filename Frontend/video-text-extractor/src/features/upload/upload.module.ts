import { NgModule } from '@angular/core';
import { SharedModule } from '@shared/shared.module';
import { UploadRoutingModule } from './upload-routing.module';
import { UploadPageComponent } from './pages/upload-page/upload-page.component';

@NgModule({
  declarations: [UploadPageComponent],
  imports: [SharedModule, UploadRoutingModule],
})
export class UploadModule {}
