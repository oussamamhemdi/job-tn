import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { keyword } from '../keywords.model';
import { EventEmitter } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  //updateUserListEvent: EventEmitter<User[]> = new EventEmitter<User[]>();
  private userSource = new BehaviorSubject<keyword[]>([]);
  currentuser = this.userSource.asObservable();

    constructor(
    ) {

    }

  updateUser(keywords: keyword[]) {
    this.userSource.next(keywords);
    }
    updateList(updatedkeywordList: keyword[]): void {
  this.userSource.next(updatedkeywordList);
}
     addUser(keywords: keyword) {
    this.userSource.next([...this.userSource.value, keywords]);
    }
}