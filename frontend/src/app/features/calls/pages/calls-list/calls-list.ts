import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, RefreshCw, Search, Upload } from 'lucide-angular';
import { CallListItem, CallStatus } from '../../../../core/models/call.model';
import { CallService } from '../../../../core/services/call.service';
import { LoadingComponent } from '../../../../shared/components/loading/loading';
import { CallTableComponent } from '../../components/call-table/call-table';

@Component({
  selector: 'app-calls-list',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule, LoadingComponent, CallTableComponent],
  templateUrl: './calls-list.html',
  styleUrl: './calls-list.scss',
})
export class CallsListComponent implements OnInit {
  private readonly callService = inject(CallService);

  calls = signal<CallListItem[]>([]);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string | null>(null);

  // Filtres locaux sur la liste renvoyée par GET /api/calls/
  searchTerm = signal<string>('');
  selectedStatus = signal<'ALL' | CallStatus>('ALL');

  filteredCalls = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const status = this.selectedStatus();

    return this.calls().filter((call) => {
      const filename = this.callService.getCallFilename(call).toLowerCase();
      const matchesSearch = !query || filename.includes(query);
      const matchesStatus = status === 'ALL' || call.status === status;
      return matchesSearch && matchesStatus;
    });
  });

  readonly searchIcon = Search;
  readonly refreshIcon = RefreshCw;
  readonly uploadIcon = Upload;

  ngOnInit(): void {
    this.loadCalls();
  }

  loadCalls(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.callService.getCalls().subscribe({
      next: (data) => {
        this.calls.set(data);
        this.isLoading.set(false);
      },
      error: (err: Error) => {
        this.errorMessage.set(err.message);
        this.isLoading.set(false);
      },
    });
  }
}
