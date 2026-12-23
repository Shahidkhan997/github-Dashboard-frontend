import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { API_BASE_URL } from '@Constants/index';
import {
  Collection,
  CollectionName,
  Page,
  PageRequest,
  Repository,
  Summary,
  SyncResult,
} from '@CustomTypes/index';

@Injectable({ providedIn: 'root' })
export class GithubService {
  private readonly http = inject(HttpClient);
  private collections$?: Observable<Collection[]>;

  /** The tables and their columns. They never change, so they are loaded once. */
  getCollections(): Observable<Collection[]> {
    this.collections$ ??= this.http
      .get<Collection[]>(`${API_BASE_URL}/data/collections`)
      .pipe(shareReplay(1));
    return this.collections$;
  }

  getSummary(): Observable<Summary> {
    return this.http.get<Summary>(`${API_BASE_URL}/data/summary`);
  }

  getRepository(id: number): Observable<Repository> {
    return this.http.get<Repository>(`${API_BASE_URL}/data/repositories/${id}`);
  }

  getPage(collection: CollectionName, request: PageRequest): Observable<Page> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(request)) {
      if (value === undefined || value === '') continue;
      params = params.set(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
    }
    return this.http.get<Page>(`${API_BASE_URL}/data/${collection}`, { params });
  }

  sync(): Observable<SyncResult> {
    return this.http.post<SyncResult>(`${API_BASE_URL}/github/sync`, null);
  }

  disconnect(): Observable<void> {
    return this.http.delete<void>(`${API_BASE_URL}/github/connection`);
  }
}
