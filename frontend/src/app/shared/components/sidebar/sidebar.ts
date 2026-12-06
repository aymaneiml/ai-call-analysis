import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  AudioWaveform,
  LayoutDashboard,
  LucideAngularModule,
  PhoneCall,
  Upload,
  X,
} from 'lucide-angular';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class SidebarComponent {
  // Contrôle l'ouverture du menu sur mobile
  isOpen = input<boolean>(false);
  closeMenu = output<void>();

  // Icônes Lucide utilisées dans le template
  readonly logoIcon = AudioWaveform;
  readonly dashboardIcon = LayoutDashboard;
  readonly callsIcon = PhoneCall;
  readonly uploadIcon = Upload;
  readonly closeIcon = X;

  onNavigate(): void {
    this.closeMenu.emit();
  }
}
