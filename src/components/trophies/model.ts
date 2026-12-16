// -family="🏆🧠"
import type { PortraitDraft, TrophyOrder } from './types';

export class TrophyEditorModel {
  order?: TrophyOrder;
  draft: PortraitDraft = { name: '', photo: '', skill: '' };
  get draft_key(): string {
    return `claude-trophy-draft-${this.order?.tier}`;
  }
  restore(order: TrophyOrder): void {
    this.order = order;
    this.draft = { name: '', photo: '', skill: '' };
    try {
      const saved = JSON.parse(localStorage.getItem(this.draft_key) || '{}');
      for (const key of ['name', 'photo', 'skill'] as const) {
        if (typeof saved[key] === 'string') this.draft[key] = saved[key];
      }
    } catch {
      /* A portrait can still be created without browser storage. */
    }
  }
  persist(): void {
    if (!this.order) return;
    try {
      localStorage.setItem(this.draft_key, JSON.stringify(this.draft));
    } catch {
      /* Storage limits do not prevent downloading the portrait. */
    }
  }
}
