import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

@Service()
export class Api {

    private http = inject(HttpClient);

    get<T>(url: string) {
        return this.http.get<T>(url);
    }

    post<T>(url: string, body: any) {
        return this.http.post<T>(url, body);
    }

    put<T>(url: string, body: any) {
        return this.http.put<T>(url, body);
    }
    
    delete<T>(url: string) {
        return this.http.delete<T>(url);
    }

}
