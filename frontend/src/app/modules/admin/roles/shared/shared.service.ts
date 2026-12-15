import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {Role } from '../role.model';
import { EventEmitter } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  private roleSource = new BehaviorSubject<Role[]>([]);
  currentrole = this.roleSource.asObservable();

    constructor(
    ) {

    }

  updateRole(roles: Role[]) {
    this.roleSource.next(roles);
    }
    updateRoleList(updatedRoleList: Role[]): void {
  this.roleSource.next(updatedRoleList);
}
     addRole(roles: Role) {
    this.roleSource.next([...this.roleSource.value, roles]);
    }
}