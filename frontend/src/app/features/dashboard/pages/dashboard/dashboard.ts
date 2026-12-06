import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  LucideAngularModule,
  PhoneCall,
  RefreshCw,
  Upload,
} from 'lucide-angular';
import { CallListItem } from '../../../../core/models/call.model';
import { CallService } from '../../../../core/services/call.service';
import { LoadingComponent } from '../../../../shared/components/loading/loading';
import { CallTableComponent } from '../../../calls/components/call-table/call-table';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, LoadingComponent, CallTableComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class DashboardComponent implements OnInit {
  private readonly callService = inject(CallService);

  // États réactifs simples avec les signaux Angular
  calls = signal<CallListItem[]>([]);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string | null>(null);

  // Statistiques calculées automatiquement à partir de la liste des appels
  totalCalls = computed(() => this.calls().length);
  completedCalls = computed(
    () => this.calls().filter((call) => call.status === 'COMPLETED').length
  );
  processingCalls = computed(
    () =>
      this.calls().filter(
        (call) => call.status === 'PENDING' || call.status === 'PROCESSING'
      ).length
  );
  failedCalls = computed(
    () => this.calls().filter((call) => call.status === 'FAILED').length
  );

  // Affiche uniquement les 5 derniers appels sur le tableau de bord
  recentCalls = computed(() => this.calls().slice(0, 5));

  readonly phoneIcon = PhoneCall;
  readonly checkIcon = CheckCircle2;
  readonly clockIcon = Clock;
  readonly alertIcon = AlertTriangle;
  readonly uploadIcon = Upload;
  readonly refreshIcon = RefreshCw;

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
