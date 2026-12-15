import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Tender } from './tender.model';

@Injectable({
    providedIn: 'root',
})
export class TenderService {
    constructor(private _httpClient: HttpClient) {
        this.headers = this.headers.set('Content-Type', 'application/json');
    }
    host = 'localhost'; // Replace with your actual host
    port = '8080';
    addtender = `http://${this.host}:${this.port}/api/app/marche/new`;
    private readonly baseUrl = `http://${this.host}:${this.port}/api/app/marche`;
    private headers = new HttpHeaders();
    addTender(data: Tender): Observable<any> {
        const token = localStorage.getItem('token'); // Retrieve the token from storage

        const httpOptions = {
            headers: new HttpHeaders({
                Authorization: `Bearer ${token}`, // Include the token in the Authorization header
                'Content-Type': 'application/json',
            }),
        };

        return this._httpClient.post<any>(this.addtender, data, httpOptions);
    }
    getOffreWithAuthorization(
        token: string,
        query: string | undefined
    ): Observable<Tender[]> {
        const headers = new HttpHeaders().set(
            'Authorization',
            `Bearer ${token}`
        );
        if (!query) {
            query = '';
        }
        const getAllOffresEndpoint = `http://${this.host}:${this.port}/api/app/marche/all?search=${query}`;
        console.log(getAllOffresEndpoint);
        return this._httpClient.get<Tender[]>(getAllOffresEndpoint, {
            headers,
        });
    }
    searchTenders(query: string): Observable<Tender[]> {
        const searchUrl = `${
            this.baseUrl
        }/search?query=query=${encodeURIComponent(query)}`;
        const requestBody = { query: query }; // Create the request body with the search query
        const token = localStorage.getItem('token'); // Retrieve the token from localStorage

        const httpOptions = {
            headers: new HttpHeaders({
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            }),
        };

        return this._httpClient.post<Tender[]>(
            searchUrl,
            requestBody,
            httpOptions
        );
    }
    getCompanyById(companyId: number, token: string): Observable<any> {
        const headersWithToken = this.headers.set(
            'Authorization',
            `Bearer ${token}`
        );
        return this._httpClient.get<any>(
            `http://${this.host}:${this.port}/companies/${companyId}`,
            { headers: headersWithToken }
        );
    }

    deleteTender(id: number): Observable<any> {
        const deleteUrl = `http://${this.host}:${this.port}/api/app/marche/${id}`;

        const token = localStorage.getItem('token'); // Retrieve the token from storage

        const httpOptions = {
            headers: new HttpHeaders({
                Authorization: `Bearer ${token}`, // Include the token in the Authorization header
            }),
        };

        return this._httpClient.delete<any>(deleteUrl, httpOptions);
    }
}
