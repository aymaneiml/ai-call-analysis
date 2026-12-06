import { Routes } from '@angular/router';
import { CallDetailsComponent } from './features/calls/pages/call-details/call-details';
import { CallsListComponent } from './features/calls/pages/calls-list/calls-list';
import { DashboardComponent } from './features/dashboard/pages/dashboard/dashboard';
import { UploadCallComponent } from './features/upload/pages/upload-call/upload-call';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'calls', component: CallsListComponent },
  { path: 'calls/:id', component: CallDetailsComponent },
  { path: 'upload', component: UploadCallComponent },
  { path: '**', redirectTo: 'dashboard' },
];
