import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, TimeoutError, catchError, throwError, timeout } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CallDetails,
  CallListItem,
  UploadCallResponse,
} from '../models/call.model';

@Injectable({
  providedIn: 'root',
})
export class CallService {
  // Injection moderne d'HttpClient via la fonction inject()
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api/calls`;

  /**
   * Récupère la liste de tous les appels enregistrés dans le backend.
   */
  getCalls(): Observable<CallListItem[]> {
    return this.http
      .get<CallListItem[]>(`${this.baseUrl}/`)
      .pipe(
        timeout(10000),
        catchError((error) => this.handleError(error))
      );
  }

  /**
   * Récupère les détails complets d'un appel (transcription, interlocuteurs, analyse IA).
   */
  getCallById(callId: number): Observable<CallDetails> {
    return this.http
      .get<CallDetails>(`${this.baseUrl}/${callId}`)
      .pipe(
        timeout(10000),
        catchError((error) => this.handleError(error))
      );
  }

  /**
   * Envoie un fichier audio au backend en multipart/form-data.
   * Pour cette première version sans authentification, user_id vaut 1 par défaut.
   */
  uploadCall(file: File, userId = 1): Observable<UploadCallResponse> {
    const formData = new FormData();
    formData.append('user_id', String(userId));
    formData.append('file', file);

    return this.http
      .post<UploadCallResponse>(`${this.baseUrl}/upload`, formData)
      .pipe(catchError((error) => this.handleError(error)));
  }

  /**
   * Formate un nom de fichier quelle que soit la propriété renvoyée par le backend.
   */
  getCallFilename(call: Pick<CallListItem, 'original_filename' | 'filename'>): string {
    return call.original_filename ?? call.filename ?? 'Fichier inconnu';
  }

  /**
   * Transforme une erreur HTTP technique en un message compréhensible.
   */
  private handleError(error: HttpErrorResponse | TimeoutError): Observable<never> {
    let message = 'Une erreur est survenue lors de la communication avec le serveur.';

    if (error instanceof TimeoutError) {
      message = 'Le serveur backend met trop de temps à répondre (timeout).';
    } else if (error.status === 0 || error.status === 502 || error.status === 504) {
      message = 'Impossible de joindre le serveur backend. Vérifiez qu’il est bien démarré.';
    } else if (typeof error.error?.detail === 'string') {
      message = error.error.detail;
    } else if (error.status === 404) {
      message = 'Ressource introuvable.';
    } else if (error.status >= 500) {
      message = 'Erreur interne du serveur backend.';
    }

    return throwError(() => new Error(message));
  }
}
