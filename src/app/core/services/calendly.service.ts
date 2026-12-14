import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

declare global {
  interface Window {
    Calendly?: {
      initPopupWidget(options: { url: string }): void;
    };
  }
}

const CALENDLY_URL = 'https://calendly.com/egab/new-meeting';
const CALENDLY_SCRIPT = 'https://assets.calendly.com/assets/external/widget.js';
const CALENDLY_STYLES = 'https://assets.calendly.com/assets/external/widget.css';

/** Opens the Calendly booking popup, loading its script on first use. Falls back to a new tab. */
@Injectable({ providedIn: 'root' })
export class CalendlyService {
  private readonly document = inject(DOCUMENT);

  async open(): Promise<void> {
    try {
      this.ensureStyles();
      await this.loadScript();
      window.Calendly?.initPopupWidget({ url: CALENDLY_URL });
    } catch {
      this.document.defaultView?.open(CALENDLY_URL, '_blank', 'noopener,noreferrer');
    }
  }

  private ensureStyles(): void {
    if (this.document.querySelector(`link[href="${CALENDLY_STYLES}"]`)) {
      return;
    }

    const link = this.document.createElement('link');
    link.rel = 'stylesheet';
    link.href = CALENDLY_STYLES;
    this.document.head.appendChild(link);
  }

  private loadScript(): Promise<void> {
    if (window.Calendly) {
      return Promise.resolve();
    }

    const existing = this.document.querySelector<HTMLScriptElement>(`script[src="${CALENDLY_SCRIPT}"]`);
    if (existing) {
      return new Promise((resolve, reject) => {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Calendly failed to load.')), { once: true });
      });
    }

    return new Promise((resolve, reject) => {
      const script = this.document.createElement('script');
      script.src = CALENDLY_SCRIPT;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Calendly failed to load.'));
      this.document.body.appendChild(script);
    });
  }
}
