import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import {  keyword } from './keywords.model';

@Injectable({
  providedIn: 'root'
})
export class KeywordService {

  constructor(private _httpClient: HttpClient) { }
  host = 'localhost'; // Replace with your actual host
  port = '8080';
  addtender = `http://${this.host}:${this.port}/api/app/marche/new`;  
  getAllKeywordsEndpoint = `http://${this.host}:${this.port}/api/app/keyword/all`;
  addkeyword(data: keyword): Observable<any> {
  const token = localStorage.getItem('token'); // Retrieve the token from storage

  const httpOptions = {
    headers: new HttpHeaders({
      'Authorization': `Bearer ${token}`, // Include the token in the Authorization header
      'Content-Type': 'application/json',
    })
  };

  return this._httpClient.post<any>(this.addtender, data, httpOptions);
}

   getKeywordWithAuthorization(token: string): Observable<keyword[]> {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this._httpClient.get<keyword[]>(this.getAllKeywordsEndpoint, { headers });
    }
}
