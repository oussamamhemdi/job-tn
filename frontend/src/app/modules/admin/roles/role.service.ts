import { HttpClient , HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { Role } from './role.model';

@Injectable({
  providedIn: 'root'
})



export class RoleService {

    constructor(private _httpClient: HttpClient) { }
    host = 'localhost'; // Replace with your actual host
    port = '8080';
    getAllUsersEndpoint = `http://${this.host}:${this.port}/api/app/role/all`;
    addrole = `http://${this.host}:${this.port}/api/app/role/new`;
   addRole(data: Role): Observable<any> {
  const token = localStorage.getItem('token'); // Retrieve the token from storage

  const httpOptions = {
    headers: new HttpHeaders({
      'Authorization': `Bearer ${token}`, // Include the token in the Authorization header
      'Content-Type': 'application/json',
    })
  };

  return this._httpClient.post<any>(this.addrole, data, httpOptions);
    }
    deleteRole(id: number): Observable<any> {
  const deleteUrl = `http://${this.host}:${this.port}/api/app/role/${id}`;

  const token = localStorage.getItem('token'); // Retrieve the token from storage

  const httpOptions = {
    headers: new HttpHeaders({
      'Authorization': `Bearer ${token}`, // Include the token in the Authorization header
    })
  };

  return this._httpClient.delete<any>(deleteUrl, httpOptions);
}

    getRoleWithAuthorization(token: string): Observable<Role[]> {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this._httpClient.get<Role[]>(this.getAllUsersEndpoint, { headers });
    }
    updateRole(role: Role): Observable<any> {
  const updateUrl = `http://${this.host}:${this.port}/api/app/role/${role.id}`;

  const token = localStorage.getItem('token'); // Retrieve the token from storage

  const httpOptions = {
    headers: new HttpHeaders({
      'Authorization': `Bearer ${token}`, // Include the token in the Authorization header
      'Content-Type': 'application/json',
    })
  };

  return this._httpClient.put<any>(updateUrl, role, httpOptions);
}
  }
