import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { User } from '../user.model';
import { EventEmitter } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  //updateUserListEvent: EventEmitter<User[]> = new EventEmitter<User[]>();
  private userSource = new BehaviorSubject<User[]>([]);
  currentuser = this.userSource.asObservable();

    constructor(
    ) {

    }

  updateUser(users: User[]) {
    this.userSource.next(users);
    }
    updateUserList(updatedUserList: User[]): void {
  this.userSource.next(updatedUserList);
}
     addUser(users: User) {
    this.userSource.next([...this.userSource.value, users]);
    }
}




/*import { Injectable } from '@angular/core';
import { User } from '../user.model';

@Injectable()
export class SharedService {
  private sharedUser: User;

  constructor() { }

  setSharedUser(user: User): void {
    this.sharedUser = user;
  }

  getSharedUser(): User {
    return this.sharedUser;
  }
}*/
