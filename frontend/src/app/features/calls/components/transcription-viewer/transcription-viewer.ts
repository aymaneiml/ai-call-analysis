import { Component, input } from '@angular/core';
import { FileText, LucideAngularModule, MessageSquare } from 'lucide-angular';
import { CallSpeaker, CallTranscription } from '../../../../core/models/call.model';

@Component({
  selector: 'app-transcription-viewer',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './transcription-viewer.html',
  styleUrl: './transcription-viewer.scss',
})
export class TranscriptionViewerComponent {
  transcription = input<CallTranscription | null>(null);
  speakers = input<CallSpeaker[]>([]);

  readonly fileTextIcon = FileText;
  readonly segmentIcon = MessageSquare;

  // Associe un speaker_id à son nom d'affichage ou son label (A, B, ...)
  getSpeakerName(speakerId: number | null): string {
    if (speakerId === null) {
      return 'Interlocuteur inconnu';
    }
    const speaker = this.speakers().find((item) => item.id === speakerId);
    if (!speaker) {
      return `Interlocuteur #${speakerId}`;
    }
    return speaker.display_name || `Interlocuteur ${speaker.label}`;
  }

  // Formate un temps en secondes vers mm:ss.d
  formatTimestamp(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(1).padStart(4, '0');
    return `${String(mins).padStart(2, '0')}:${secs}`;
  }
}
