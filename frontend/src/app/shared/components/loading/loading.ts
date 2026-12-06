import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading',
  standalone: true,
  templateUrl: './loading.html',
  styleUrl: './loading.scss',
})
export class LoadingComponent {
  // Message personnalisable affiché sous le spinner
  message = input<string>('Chargement en cours...');
}
