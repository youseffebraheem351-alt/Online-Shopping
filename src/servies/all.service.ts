import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { shareReplay } from 'rxjs/operators';
import { Inter } from '../interfase/inter';
import { CATALOG, CatalogCategory } from '../data/catalog';

export interface CatalogState {
  items: Inter[];
  loading: boolean;
  /** Kept for the pages; the shop's own catalogue always loads, so this stays false. */
  offline: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AllService {

  /** The catalogue that ships with the shop. */
  local(category?: CatalogCategory): Inter[] {
    return category ? CATALOG.filter(item => item.category === category) : CATALOG.slice();
  }

  /**
   * Products for a page, read straight from the bundled catalogue, so every
   * grid is complete on the first paint and never waits on anything outside
   * the site.
   */
  catalog(category?: CatalogCategory): Observable<CatalogState> {
    const key = category ?? 'all';
    const known = this.streams.get(key);
    if (known) {
      return known;
    }

    const state: CatalogState = { items: this.local(category), loading: false, offline: false };
    const stream = of(state).pipe(shareReplay({ bufferSize: 1, refCount: false }));
    this.streams.set(key, stream);
    return stream;
  }

  /** Refresh a page's products. */
  retry(category?: CatalogCategory): Observable<CatalogState> {
    this.streams.delete(category ?? 'all');
    return this.catalog(category);
  }

  details(id: string | number | null): Observable<Inter | undefined> {
    return of(CATALOG.find(item => String(item.id) === String(id)));
  }

  private streams = new Map<string, Observable<CatalogState>>();
}
