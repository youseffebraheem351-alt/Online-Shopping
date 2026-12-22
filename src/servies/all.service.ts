import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, map, shareReplay, startWith, timeout } from 'rxjs/operators';
import { Inter } from '../interfase/inter';
import { CATALOG, CatalogCategory } from '../data/catalog';

export interface CatalogState {
  items: Inter[];
  loading: boolean;
  /** true when the saved catalogue is on screen because the live feed did not answer */
  offline: boolean;
}

const API = 'https://fakestoreapi.com/products';
const TIMEOUT_MS = 6000;

@Injectable({
  providedIn: 'root'
})
export class AllService {

  constructor(private _HttpClient: HttpClient) { }

  /** The bundled catalogue: always there, so the grid is never empty. */
  local(category?: CatalogCategory): Inter[] {
    return category ? CATALOG.filter(item => item.category === category) : CATALOG.slice();
  }

  /**
   * Products for a page. The bundled catalogue is shown straight away and the
   * live feed replaces it when it answers; if the feed fails the bundled
   * products stay on screen and `offline` turns true so the page can offer a retry.
   */
  catalog(category?: CatalogCategory): Observable<CatalogState> {
    const key = category ?? 'all';
    const known = this.streams.get(key);
    if (known) {
      return known;
    }

    const bundled = this.local(category);
    const cached = this.cache.get(key);

    // The server render never waits on the third-party API.
    if (typeof window === 'undefined') {
      const serverState: CatalogState = { items: cached ?? bundled, loading: false, offline: false };
      const serverStream = of(serverState);
      this.streams.set(key, serverStream);
      return serverStream;
    }

    const stream = this._HttpClient.get<Inter[]>(this.apiUrl(category)).pipe(
      timeout(TIMEOUT_MS),
      map(items => (Array.isArray(items) && items.length ? this.withLocalImages(items) : bundled)),
      map((items): CatalogState => {
        this.cache.set(key, items);
        return { items, loading: false, offline: false };
      }),
      catchError(() => of<CatalogState>({ items: cached ?? bundled, loading: false, offline: true })),
      startWith<CatalogState>({ items: cached ?? bundled, loading: true, offline: false }),
      shareReplay({ bufferSize: 1, refCount: false })
    );
    this.streams.set(key, stream);
    return stream;
  }

  /** Drop the remembered result and ask the live feed again. */
  retry(category?: CatalogCategory): Observable<CatalogState> {
    this.streams.delete(category ?? 'all');
    return this.catalog(category);
  }

  details(id: string | number | null): Observable<Inter | undefined> {
    const fallback = CATALOG.find(item => String(item.id) === String(id));
    if (typeof window === 'undefined') {
      return of(fallback);
    }
    return this._HttpClient.get<Inter>(`${API}/${id}`).pipe(
      timeout(TIMEOUT_MS),
      map(item => (item && item.id ? this.withLocalImages([item])[0] : fallback)),
      catchError(() => of(fallback))
    );
  }

  private apiUrl(category?: CatalogCategory): string {
    return category ? `${API}/category/${encodeURIComponent(category)}` : API;
  }

  /** Keep pictures on our own host so a slow feed cannot leave broken tiles. */
  private withLocalImages(items: Inter[]): Inter[] {
    return items.map(item => {
      const local = CATALOG.find(product => product.id === item.id);
      return local ? { ...item, image: local.image } : item;
    });
  }

  private cache = new Map<string, Inter[]>();
  private streams = new Map<string, Observable<CatalogState>>();
}
