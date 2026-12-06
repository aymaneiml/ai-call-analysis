import { Component, input } from '@angular/core';
import { CallStatus } from '../../../core/models/call.model';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.scss',
})
export class StatusBadgeComponent {
  // Statut reçu depuis le composant parent
  status = input.required<CallStatus>();

  get label(): string {
    switch (this.status()) {
      case 'PENDING':
        return 'En attente';
      case 'PROCESSING':
        return 'En cours';
      case 'COMPLETED':
        return 'Terminé';
      case 'FAILED':
        return 'Échoué';
    }
  }

  get cssClass(): string {
    return `badge badge--${this.status().toLowerCase()}`;
  }
}
