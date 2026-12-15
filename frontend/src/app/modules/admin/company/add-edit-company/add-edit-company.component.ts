import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { CompanyService } from '../company.service';
import { DialogRef } from '@angular/cdk/dialog';
import { MatDialogRef } from '@angular/material/dialog';
import {Company} from '../company.model' ; 
import { SharedService } from '../shared/shared.service';
@Component({
  selector: 'app-add-edit-company',
  templateUrl: './add-edit-company.component.html',
  styleUrls: ['./add-edit-company.component.scss']
})
export class AddEditCompanyComponent {
    companyForm : FormGroup;

    constructor(private _fb:FormBuilder, private _companyservice: CompanyService, private dialogRef: MatDialogRef<AddEditCompanyComponent>, private _sharedService: SharedService )
    {
      this.companyForm = this._fb.group({
        name: '',
        phone: '',
        email: '',
        address: '',
        managedby:'' , 
      });
    }

    onSubmit() {
        const newcompany: Company = {
            id: 1,
            name: this.companyForm.value.name,
            phone: this.companyForm.value. phone,
            email: this.companyForm.value.email,
            address: this.companyForm.value.address,
            managedby:this.companyForm.value.managedby

        };
  if (this.companyForm.valid) {
    this._companyservice.addCompany(this.companyForm.value).subscribe({
      next: (response: any) => {
        console.log(response);
        alert('Company added');
        this.companyForm.reset();
        this._sharedService. addCompany(newcompany) // Set the shared user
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
