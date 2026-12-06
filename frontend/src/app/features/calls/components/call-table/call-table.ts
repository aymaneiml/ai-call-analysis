import { DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Eye, LucideAngularModule } from 'lucide-angular';
import { CallListItem } from '../../../../core/models/call.model';
import { CallService } from '../../../../core/services/call.service';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-call-table',
  standalone: true,
  imports: [DatePipe, RouterLink, LucideAngularModule, StatusBadgeComponent],
  templateUrl: './call-table.html',
  styleUrl: './call-table.scss',
})
export class CallTableComponent {
  private readonly callService = inject(CallService);

  calls = input.required<CallListItem[]>();
  readonly eyeIcon = Eye;

  getFilename(call: CallListItem): string {
    return this.callService.getCallFilename(call);
  }

  formatDuration(seconds: number | null): string {
    if (seconds === null || seconds === undefined) {
      return '—';
    }
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
}
