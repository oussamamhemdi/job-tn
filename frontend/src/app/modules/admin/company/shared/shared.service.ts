import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {  Company } from '../company.model';
import { EventEmitter } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  //updateUserListEvent: EventEmitter<User[]> = new EventEmitter<User[]>();
  private companySource = new BehaviorSubject<Company[]>([]);
  currentcompany = this.companySource.asObservable();

    constructor(
    ) {

    }

  updateCompany(companies: Company[]) {
    this.companySource.next(companies);
    }
    updateCompanyList(updatedCompanyList: Company[]): void {
  this.companySource.next(updatedCompanyList);
}
     addCompany(companies: Company) {
    this.companySource.next([...this.companySource.value, companies]);
    }
}