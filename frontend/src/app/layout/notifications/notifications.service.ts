import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map, Observable, ReplaySubject,tap , Subject } from 'rxjs';
import { Notification } from 'app/layout/notifications/notifications.types';
import { webSocket, WebSocketSubject  } from 'rxjs/webSocket';
import { environment } from 'app/layout/notifications/environment'
import { notifications } from '../../mock-api/common/notifications/data';
@Injectable({
    providedIn: 'root',
})
export class NotificationsService {
    private socket: WebSocket;
    private subject: Subject<any> = new Subject<any>();
    private webSocket: WebSocketSubject<any>;
    notifications: any[] = [];
    private _notifications: ReplaySubject<Notification[]> = new ReplaySubject<
        Notification[]
    >(1);

    /**
     * Constructor
     */
    constructor(private _httpClient: HttpClient) {}
    /*        this.webSocket = new WebSocketSubject<any>('ws://localhost:8080/ws');
    this.webSocket.subscribe(
       (message) => {
    console.log('Received WebSocket message:', message);
    this.handleMessage(message);
  },
  (error) => console.error('WebSocket error:', error),
  () => console.log('WebSocket connection closed.')
);


    }
     private handleMessage(message: any): void {
    try {
      const notification = message.message; // Extract the 'message' field from the received object
      if (notification) {
        this.notifications.push(notification);
      }
    } catch (error) {
      console.error('Error parsing notification:', error);
    }
  } */

    host = 'localhost'; // Replace with your actual host
    port = '8080';
    getAllNotification = `http://${this.host}:${this.port}/api/app/notification/get`;
    private readonly baseUrl = `http://${this.host}:${this.port}/api/app/notification`;
    getNotificationWithAuthorization(
        token: string
    ): Observable<Notification[]> {
        const headers = new HttpHeaders().set(
            'Authorization',
            `Bearer ${token}`
        );
        return this._httpClient.get<Notification[]>(this.getAllNotification, {
            headers,
        });
    }
    // Function to call the backend API for updating all notifications
    UpdateAll(notifications: Notification): Observable<any> {
        const updateUrl = `http://${this.host}:${this.port}/api/app/notification/updateAll`;

        const token = localStorage.getItem('token'); // Retrieve the token from storage

        const httpOptions = {
            headers: new HttpHeaders({
                Authorization: `Bearer ${token}`, // Include the token in the Authorization header
                'Content-Type': 'application/json',
            }),
        };

        return this._httpClient.put<any>(updateUrl, notifications, httpOptions);
    }
    // -----------------------------------------------------------------------------------------------------
    // @ Accessors
    // -----------------------------------------------------------------------------------------------------

    /**
     * Getter for notifications
     */

    /*  get notifications$(): Observable<Notification[]> {
        return this._notifications.asObservable();
    }*/

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Get all notifications
     */
    /* getAll(): Observable<Notification[]> {
        return this._httpClient.get<Notification[]>('api/common/notifications').pipe(
            tap((notifications) => {
                this._notifications.next(notifications);
            })
        );
    }*/

    /**
     * Create a notification
     *
     * @param notification
     */
    /* host = 'localhost'; // Replace with your actual host
    port = '8080';
     getAllnotifications = `ws://${this.host}:${this.port}/api/notifications/ws`;
    notify = `http://${this.host}:${this.port}/api/notifications/notify`;

    Notify(data: Notification): Observable<any> {
        const token = localStorage.getItem('token'); // Retrieve the token from storage

        const httpOptions = {
            headers: new HttpHeaders({
                'Authorization': `Bearer ${token}`, // Include the token in the Authorization header
                'Content-Type': 'application/json',
            })
        };
        return this._httpClient.post<any>(this.notify, data, httpOptions);
    }
        getNotificationWithAuthorization(token: string): Observable <Notification[]> {
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return this._httpClient.get<Notification[]>(this.getAllnotifications, { headers });
    }
        /*   create(notification: Notification): Observable<Notification>
           {
               return this.notifications$.pipe(
                   take(1),
                   switchMap(notifications => this._httpClient.post<Notification>('api/common/notifications', { notification }).pipe(
                       map((newNotification) => {

                           // Update the notifications with the new notification
                           this._notifications.next([...notifications, newNotification]);

                           // Return the new notification from observable
                           return newNotification;
                       })
                   ))
               );
           }*/

    /**
     * Update the notification
     *
     * @param id
     * @param notification
     */
    /*update(id: string, notification: Notification): Observable<Notification>
        {
            return this.notifications$.pipe(
                take(1),
                switchMap(notifications => this._httpClient.patch<Notification>('api/common/notifications', {
                    id,
                    notification
                }).pipe(
                    map((updatedNotification: Notification) => {

                        // Find the index of the updated notification
                        const index = notifications.findIndex(item => item.id === id);

                        // Update the notification
                        notifications[index] = updatedNotification;

                        // Update the notifications
                        this._notifications.next(notifications);

                        // Return the updated notification
                        return updatedNotification;
                    })
                ))
            );
        }*/

    /**
     * Delete the notification
     *
     * @param id
     */
    /* delete (id: string): Observable<boolean>
         {
             return this.notifications$.pipe(
                 take(1),
                 switchMap(notifications => this._httpClient.delete<boolean>('api/common/notifications', { params: { id } }).pipe(
                     map((isDeleted: boolean) => {

                         // Find the index of the deleted notification
                         const index = notifications.findIndex(item => item.id === id);

                         // Delete the notification
                         notifications.splice(index, 1);

                         // Update the notifications
                         this._notifications.next(notifications);

                         // Return the deleted status
                         return isDeleted;
                     })
                 ))
             );
         }

         /**
          * Mark all notifications as read
          */
    /*  markAllAsRead(): Observable<boolean>
         {
             return this.notifications.pipe(
                 take(1),
                 switchMap(notifications => this._httpClient.get<boolean>('api/common/notifications/mark-all-as-read').pipe(
                     map((isUpdated: boolean) => {

                         // Go through all notifications and set them as read
                         notifications.forEach((notification, index) => {
                             notifications[index].read = true;
                         });

                         // Update the notifications
                         this._notifications.next(notifications);

                         // Return the updated status
                         return isUpdated;
                     })
                 ))
             );
         }*/
}

