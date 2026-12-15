import { HttpClient , HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Company } from './company.model';

@Injectable({
  providedIn: 'root'
})


export class CompanyService {

    constructor(private _httpClient: HttpClient) { }
host = 'localhost'; // Replace with your actual host
port = '8080'; // Replace with your actual port
addcompany = `http://${this.host}:${this.port}/api/app/company/new`;
getAllCompanyEndpoint = `http://${this.host}:${this.port}/api/app/company/all`;

    addCompany(data: Company): Observable<any> {
  const token = localStorage.getItem('token'); // Retrieve the token from storage

  const httpOptions = {
    headers: new HttpHeaders({
      'Authorization': `Bearer ${token}`, // Include the token in the Authorization header
      'Content-Type': 'application/json',
    })
  };

  return this._httpClient.post<any>(this.addcompany, data, httpOptions);
}

    getCompanyWithAuthorization(token: string): Observable< Company[]> {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this._httpClient.get<Company[]>(this.getAllCompanyEndpoint, { headers });
    }
  }
