import { Component, OnDestroy, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  FileAudio,
  LucideAngularModule,
  Trash2,
  Upload,
  UploadCloud,
} from 'lucide-angular';
import { CallService } from '../../../../core/services/call.service';
import { LoadingComponent } from '../../../../shared/components/loading/loading';

@Component({
  selector: 'app-upload-call',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, LoadingComponent],
  templateUrl: './upload-call.html',
  styleUrl: './upload-call.scss',
})
export class UploadCallComponent implements OnDestroy {
  private readonly callService = inject(CallService);
  private readonly router = inject(Router);

  // Formats audio acceptés par le backend
  readonly acceptedExtensions = ['.mp3', '.wav', '.m4a', '.ogg', '.webm', '.flac'];
  readonly acceptAttribute = '.mp3,.wav,.m4a,.ogg,.webm,.flac,audio/*';

  selectedFile = signal<File | null>(null);
  isUploading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  private redirectTimer: ReturnType<typeof setTimeout> | null = null;

  readonly cloudIcon = UploadCloud;
  readonly fileIcon = FileAudio;
  readonly trashIcon = Trash2;
  readonly uploadIcon = Upload;

  ngOnDestroy(): void {
    if (this.redirectTimer) {
      clearTimeout(this.redirectTimer);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    if (!file) {
      return;
    }

    this.validateAndSelectFile(file);
    // Réinitialise l'input pour pouvoir re-sélectionner le même fichier après suppression
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    const file = event.dataTransfer?.files?.[0] ?? null;
    if (file) {
      this.validateAndSelectFile(file);
    }
  }

  removeSelectedFile(): void {
    this.selectedFile.set(null);
    this.errorMessage.set(null);
    this.successMessage.set(null);
  }

  upload(): void {
    const file = this.selectedFile();
    if (!file || this.isUploading()) {
      return;
    }

    this.isUploading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    // user_id est fixé à 1 pour cette première version sans authentification
    this.callService.uploadCall(file, 1).subscribe({
      next: (response) => {
        this.isUploading.set(false);
        this.successMessage.set(
          `Fichier "${response.filename}" importé avec succès. Redirection vers les détails...`
        );

        this.redirectTimer = setTimeout(() => {
          this.router.navigate(['/calls', response.call_id]);
        }, 800);
      },
      error: (err: Error) => {
        this.isUploading.set(false);
        this.errorMessage.set(err.message);
      },
    });
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} o`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
  }

  private validateAndSelectFile(file: File): void {
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const lowerName = file.name.toLowerCase();
    const hasValidExtension = this.acceptedExtensions.some((ext) =>
      lowerName.endsWith(ext)
    );

    if (!hasValidExtension) {
      this.errorMessage.set(
        'Format non pris en charge. Formats acceptés : MP3, WAV, M4A, OGG, WEBM, FLAC.'
      );
      return;
    }

    this.selectedFile.set(file);
  }
}
