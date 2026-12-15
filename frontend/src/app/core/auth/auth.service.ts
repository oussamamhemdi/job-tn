import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {
    catchError,
    Observable,
    tap,
    of,
    switchMap,
    throwError,
    flatMap,
} from 'rxjs';
// import { JwtHelperService } from '@auth0/angular-jwt';
import { AuthUtils } from 'app/core/auth/auth.utils';
import { UserService } from 'app/core/user/user.service';
import { User } from 'app/modules/admin/user/user.model';

@Injectable()
export class AuthService {
    private _authenticated: boolean = false;
    loggedInUserId: number | null = null;
    token: string;
    private signInResponse: any;
    /**
     * Constructor
     */
    constructor(
        private _httpClient: HttpClient,
        private _userService: UserService // private _user: User
    ) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Accessors
    // -----------------------------------------------------------------------------------------------------

    /**
     * Setter & getter for access token
     */
    set accessToken(token: string) {
        localStorage.setItem('token', token);
    }

    getToken(): string {
        return localStorage.getItem('token') ?? '';
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Forgot password
     *
     * @param email
     */
    forgotPassword(email: string): Observable<any> {
        return this._httpClient.post('api/auth/forgot-password', email);
    }
    /**
     * Get the currently logged-in user's information by ID
     */
    getUserById(userId: number): Observable<User> {
        const getUserUrl = `http://localhost:8080/api/app/user/${userId}`;

        const httpOptions = {
            headers: new HttpHeaders({
                Authorization: `Bearer ${this.getToken()}`,
            }),
        };

        return this._httpClient.get<User>(getUserUrl, httpOptions);
    }

    /**
     * Reset password
     *
     * @param password
     */
    resetPassword(password: string): Observable<any> {
        return this._httpClient.post('api/auth/reset-password', password);
    }

    /**
     * Sign in
     *
     * @param credentials
     */
    host = 'localhost'; // Replace with your actual host
    port = '8080'; // Replace with your actual port
    signInUrl = `http://${this.host}:${this.port}/api/auth/signin`;
    getAllNotification = `http://${this.host}:${this.port}/api/app/notification/get`;
    signIn(credentials: { email: string; password: string }): Observable<any> {
        // Throw an error if the user is already logged in
        if (this._authenticated) {
            return throwError('User is already logged in.');
        }

        return this._httpClient.post(this.signInUrl, credentials).pipe(
            switchMap((response: any) => {
                console.log('Sign-in response:', response);
                // Store the access token in the local storage
                localStorage.setItem('token', response.token);
                // Set the authenticated flag to true
                this._authenticated = true;
                if (response.user && response.user.id) {
                    // Store the user ID
                    this.loggedInUserId = response.user.id;
                } else {
                    console.error('User data not found in the response.');
                }
                // Store the user on the user service
                this._userService.user = response.user;
                this.signInResponse = response;
                // Set Authorization header with the access token
                const headers = new HttpHeaders().set(
                    'Authorization',
                    `Bearer ${response.token}`
                );
                // Call getAllNotification API with the Authorization header
                return this._httpClient
                    .get(this.getAllNotification, { headers })
                    .pipe(
                        flatMap((notificationResponse: any[]) => {
                            // Calculate the length of the response array and store it in localStorage as 'count'
                            localStorage.setItem(
                                'notificationCount',
                                notificationResponse
                                    .filter((not) => !not.is_show)
                                    .length.toString()
                            );
                            // Return a new observable with the original response
                            return of(response);
                        })
                    );
            })
        );
    }
    getSignInResponse(): any {
        return this.signInResponse;
    }
    // getUserIdFromToken(): number | null {
    //     const tokenParts = this.token.split('.');
    //     if (tokenParts.length !== 3) {
    //         return null; // Invalid token format
    //     }

    //     try {
    //         const payload = JSON.parse(atob(tokenParts[1]));
    //         if (payload.user_id) {
    //             return payload.user_id;
    //         }
    //     } catch (error) {
    //         console.error('Error decoding token payload:', error);
    //     }

    //     return null;
    // }
    /**
     * Sign in using the access token
     */
    signInUsingToken(): Observable<any> {
        // Sign in using the token
        return this._httpClient
            .post('api/auth/sign-in-with-token', {
                accessToken: this.accessToken,
            })
            .pipe(
                catchError(() =>
                    // Return false
                    of(false)
                ),
                switchMap((response: any) => {
                    // Replace the access token with the new one if it's available on
                    // the response object.
                    //
                    // This is an added optional step for better security. Once you sign
                    // in using the token, you should generate a new one on the server
                    // side and attach it to the response object. Then the following
                    // piece of code can replace the token with the refreshed one.
                    if (response.accessToken) {
                        this.accessToken = response.accessToken;
                    }

                    // Set the authenticated flag to true
                    this._authenticated = true;

                    // Store the user on the user service
                    this._userService.user = response.user;

                    // Return true
                    return of(true);
                })
            );
    }

    /**
     * Sign out
     */
    signOut(): Observable<any> {
        // Remove the access token from the local storage
        localStorage.removeItem('accessToken');

        // Set the authenticated flag to false
        this._authenticated = false;

        // Return the observable
        return of(true);
    }

    /**
     * Sign up
     *
     * @param user
     */
    signUpUrl = `http://${this.host}:${this.port}/api/auth/signup`;
    signUp(user: {
        name: string;
        email: string;
        password: string;
        company: string;
    }): Observable<any> {
        return this._httpClient.post(this.signUpUrl, user);
    }

    /**
     * Unlock session
     *
     * @param credentials
     */
    unlockSession(credentials: {
        email: string;
        password: string;
    }): Observable<any> {
        return this._httpClient.post('api/auth/unlock-session', credentials);
    }

    /**
     * Check the authentication status
     */
    check(): Observable<boolean> {
        // Check if the user is logged in
        if (this._authenticated) {
            return of(true);
        }

        // Check the access token availability
        if (!this.accessToken) {
            return of(false);
        }

        // Check the access token expire date
        if (AuthUtils.isTokenExpired(this.accessToken)) {
            return of(false);
        }

        // If the access token exists and it didn't expire, sign in using it
        return this.signInUsingToken();
    }
}
