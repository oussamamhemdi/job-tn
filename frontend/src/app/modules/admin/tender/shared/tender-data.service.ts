import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Tender } from '../tender.model';

@Injectable({
  providedIn: 'root'
})
export class TenderDataService {
  private tenderSource = new BehaviorSubject<Tender[]>([]);
  currentTenders = this.tenderSource.asObservable();

    constructor() { }

  updateTenders(tenders: Tender[]) {
    this.tenderSource.next(tenders);
  }
     addTender(tender: Tender) {
    this.tenderSource.next([...this.tenderSource.value, tender]);
  }
}




