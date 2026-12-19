import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Api {
  private http = inject(HttpClient);

  get<T>(url: string) {
    return this.http.get<T>(url);
  }

  getWithHeaders<T>(url: string, headers: any) {
    return this.http.get<T>(url, headers);
  }

  post<T>(url: string, body: unknown) {
    return this.http.post<T>(url, body);
  }

  postWithHeaders<T>(url: string, body: unknown, headers: any) {
    return this.http.post<T>(url, body, headers);
  }

  put<T>(url: string, body: unknown) {
    return this.http.put<T>(url, body);
  }

  delete<T>(url: string) {
    return this.http.delete<T>(url);
  }
}
