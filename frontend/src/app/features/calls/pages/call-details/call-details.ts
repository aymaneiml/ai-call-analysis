import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  ArrowLeft,
  Clock,
  Globe,
  LucideAngularModule,
  RefreshCw,
  Users,
} from 'lucide-angular';
import { Subscription, interval, switchMap } from 'rxjs';
import { CallDetails } from '../../../../core/models/call.model';
import { CallService } from '../../../../core/services/call.service';
import { LoadingComponent } from '../../../../shared/components/loading/loading';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge';
import { AnalysisCardComponent } from '../../components/analysis-card/analysis-card';
import { TranscriptionViewerComponent } from '../../components/transcription-viewer/transcription-viewer';

@Component({
  selector: 'app-call-details',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    LucideAngularModule,
    LoadingComponent,
    StatusBadgeComponent,
    TranscriptionViewerComponent,
    AnalysisCardComponent,
  ],
  templateUrl: './call-details.html',
  styleUrl: './call-details.scss',
})
export class CallDetailsComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly callService = inject(CallService);

  call = signal<CallDetails | null>(null);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string | null>(null);
  isPolling = signal<boolean>(false);

  private callId = 0;
  private pollingSubscription: Subscription | null = null;

  readonly backIcon = ArrowLeft;
  readonly refreshIcon = RefreshCw;
  readonly clockIcon = Clock;
  readonly globeIcon = Globe;
  readonly usersIcon = Users;

  ngOnInit(): void {
    const idParam = Number(this.route.snapshot.paramMap.get('id'));
    if (!idParam || Number.isNaN(idParam)) {
      this.errorMessage.set("Identifiant d'appel invalide.");
      this.isLoading.set(false);
      return;
    }

    this.callId = idParam;
    this.loadCallDetails();
  }

  ngOnDestroy(): void {
    // Arrêt propre du polling lorsque l'utilisateur quitte la page
    this.stopPolling();
  }

  loadCallDetails(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.callService.getCallById(this.callId).subscribe({
      next: (data) => {
        this.call.set(data);
        this.isLoading.set(false);
        this.handlePollingForStatus(data.status);
      },
      error: (err: Error) => {
        this.errorMessage.set(err.message);
        this.isLoading.set(false);
        this.stopPolling();
      },
    });
  }

  formatDuration(seconds: number | null): string {
    if (seconds === null || seconds === undefined) {
      return '—';
    }
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  private handlePollingForStatus(status: CallDetails['status']): void {
    if (status === 'PENDING' || status === 'PROCESSING') {
      this.startPolling();
    } else {
      this.stopPolling();
    }
  }

  private startPolling(): void {
    // Évite de créer plusieurs timers si le polling est déjà actif
    if (this.pollingSubscription) {
      return;
    }

    this.isPolling.set(true);

    // Interroge le backend toutes les 5 secondes tant que le traitement est en cours
    this.pollingSubscription = interval(5000)
      .pipe(switchMap(() => this.callService.getCallById(this.callId)))
      .subscribe({
        next: (data) => {
          this.call.set(data);
          if (data.status === 'COMPLETED' || data.status === 'FAILED') {
            this.stopPolling();
          }
        },
        error: () => {
          // On arrête le polling en cas d'erreur réseau persistante
          this.stopPolling();
        },
      });
  }

  private stopPolling(): void {
    if (this.pollingSubscription) {
      this.pollingSubscription.unsubscribe();
      this.pollingSubscription = null;
    }
    this.isPolling.set(false);
  }
}
