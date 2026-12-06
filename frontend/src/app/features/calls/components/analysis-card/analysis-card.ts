import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { CheckSquare, LucideAngularModule, Sparkles, Tag } from 'lucide-angular';
import { CallAnalysis } from '../../../../core/models/call.model';

@Component({
  selector: 'app-analysis-card',
  standalone: true,
  imports: [DecimalPipe, LucideAngularModule],
  templateUrl: './analysis-card.html',
  styleUrl: './analysis-card.scss',
})
export class AnalysisCardComponent {
  analysis = input<CallAnalysis | null>(null);

  readonly sparklesIcon = Sparkles;
  readonly tagIcon = Tag;
  readonly checkIcon = CheckSquare;

  get topics(): string[] {
    return this.analysis()?.key_topics?.topics ?? [];
  }

  get actionItems(): string[] {
    return this.analysis()?.action_items?.items ?? [];
  }

  getSentimentClass(sentiment: string | null): string {
    const normalized = (sentiment ?? '').toUpperCase();
    if (normalized === 'POSITIVE') return 'sentiment--positive';
    if (normalized === 'NEGATIVE') return 'sentiment--negative';
    return 'sentiment--neutral';
  }
}
