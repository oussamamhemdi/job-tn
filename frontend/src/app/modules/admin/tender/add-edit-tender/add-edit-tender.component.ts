import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ValidatorFn, AbstractControl  } from '@angular/forms';
import { TenderService } from '../tender.service';
import { MatDialogRef } from '@angular/material/dialog';
import { TenderDataService } from '../shared/tender-data.service';
import { Tender } from '../tender.model';
import { v4 as uuidv4 } from 'uuid';
import { DatePipe } from '@angular/common';

//import { MatDatepickerInputEvent } from '@angular/material/datepicker';

@Component({
    selector: 'app-add-tender-component',
    templateUrl: './add-edit-tender.component.html',
    styleUrls: ['./add-edit-tender.component.scss'],
    providers: [DatePipe]
})
export class AddEditTenderComponent {
    tenderForm: FormGroup;
    errorMessage: string = '';
    id: string;
    dateFieldValid: boolean = true;
    constructor(private _fb: FormBuilder, private _tenderService: TenderService, private dialogRef: MatDialogRef<AddEditTenderComponent>, private formBuilder: FormBuilder, private tenderDataService: TenderDataService, private datePipe: DatePipe) {
        this.id = uuidv4();
        this.tenderForm = this._fb.group({
            acheteur_public: ['', Validators.required],
            date_pub: '',
            type: '',
            objet: '',
            echeance: '',
            company: '',
        });
    }




    // Clear error message when name changes
    clearErrorMessage() {
        this.errorMessage = '';
    }


    onSubmit() {
        const newTender: Tender = {
            id: 1,
            acheteur_public: this.tenderForm.value.acheteur_public,
            date_pub: this.tenderForm.value.date_pub ? this.datePipe.transform(this.tenderForm.value.date_pub, 'yyyy-MM-dd') : null,
            type: this.tenderForm.value.type,
            objet: this.tenderForm.value.objet,
            echeance: this.tenderForm.value.echeance ? this.datePipe.transform(this.tenderForm.value.echeance, 'yyyy-MM-dd') : null,
            company: this.tenderForm.value.company.name,
        };
        if (this.tenderForm.valid) {
            this._tenderService.addTender(this.tenderForm.value).subscribe({
                next: (response: any) => {
                    console.log(response);
                    alert('Tender added');
                    this.tenderForm.reset();
                    this.tenderDataService.addTender(newTender) // Set the shared user
                    this.dialogRef.close();
                },
                error: (err: any) => {
                    console.error(err);
                }
            });
        }



    }

    onCloseClick(): void {
        this.dialogRef.close();
    }
}





