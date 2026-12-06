import { Component, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Menu, Upload } from 'lucide-angular';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class HeaderComponent {
  // Événement émis lorsque l'utilisateur clique sur le bouton menu (mobile)
  toggleMenu = output<void>();

  readonly menuIcon = Menu;
  readonly uploadIcon = Upload;
}
