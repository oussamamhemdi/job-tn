import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { User } from './user.model';
import { environment } from '../environement/environement';
import { Token } from '@angular/compiler';

@Injectable({
    providedIn: 'root',
})
export class UserService {
    constructor(private _httpClient: HttpClient) {}
    host = 'localhost'; // Replace with your actual host
    port = '8080'; // Replace with your actual port
    adduser = `http://${this.host}:${this.port}/api/app/user/new`;
    getAllUsersEndpoint = `http://${this.host}:${this.port}/api/app/user/all`;

    private readonly baseUrl = `http://${this.host}:${this.port}/api/app/user`;
    /*User(data:User){
    return this._httpClient.post<any>(this.adduser,data);
  }*/
    addUser(data: User): Observable<any> {
        const token = localStorage.getItem('token'); // Retrieve the token from storage

        const httpOptions = {
            headers: new HttpHeaders({
                Authorization: `Bearer ${token}`, // Include the token in the Authorization header
                'Content-Type': 'application/json',
            }),
        };

        return this._httpClient.post<any>(this.adduser, data, httpOptions);
    }

    getUsersWithAuthorization(token: string): Observable<User[]> {
        const headers = new HttpHeaders().set(
            'Authorization',
            `Bearer ${token}`
        );
        return this._httpClient.get<User[]>(this.getAllUsersEndpoint, {
            headers,
        });
    }
    getUserById(userId: number): Observable<User> {
        const token = localStorage.getItem('token');
        const getUserUrl = `http://${this.host}:${this.port}/api/app/user/${userId}`;

        const httpOptions = {
            headers: new HttpHeaders({
                Authorization: `Bearer ${token}`,
            }),
        };

        return this._httpClient.get<User>(getUserUrl, httpOptions);
    }
    searchUsers(query: string): Observable<User[]> {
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

        return this._httpClient.post<User[]>(
            searchUrl,
            requestBody,
            httpOptions
        );
    }
    deleteUser(id: number): Observable<any> {
        const deleteUrl = `http://${this.host}:${this.port}/api/app/user/${id}`;

        const token = localStorage.getItem('token'); // Retrieve the token from storage

        const httpOptions = {
            headers: new HttpHeaders({
                Authorization: `Bearer ${token}`, // Include the token in the Authorization header
            }),
        };

        return this._httpClient.delete<any>(deleteUrl, httpOptions);
    }
    updateUser(user: User): Observable<any> {
        const updateUrl = `http://${this.host}:${this.port}/api/app/user/${user.id}`;

        const token = localStorage.getItem('token'); // Retrieve the token from storage

        const httpOptions = {
            headers: new HttpHeaders({
                Authorization: `Bearer ${token}`, // Include the token in the Authorization header
                'Content-Type': 'application/json',
            }),
        };

        return this._httpClient.put<any>(updateUrl, user, httpOptions);
    }
}

