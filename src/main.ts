import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
// Optional: hide the Syncfusion trial banner
// import { registerLicense } from '@syncfusion/ej2-base';
// registerLicense('YOUR LICENSE KEY');

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
