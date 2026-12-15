import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AddEditCompanyComponent } from './add-edit-company/add-edit-company.component';
import { Router } from '@angular/router';
import { UntypedFormBuilder, UntypedFormControl } from '@angular/forms';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import { Company } from './company.model'
import { CompanyService } from './company.service';
import { MatTableDataSource } from '@angular/material/table';
import {SharedService} from './shared/shared.service'
@Component({
  selector: 'company',
  templateUrl: './company.component.html',
  styleUrls: ['./company.component.scss']
})
export class CompanyComponent implements OnInit{
    companies: Company[] = [];
    searchInputControl: UntypedFormControl = new UntypedFormControl();
    isLoading: boolean = false;
    dataSource: MatTableDataSource<Company>;
   constructor (private _dialog:MatDialog,
    private _formBuilder: UntypedFormBuilder,
       private router: Router,
    private sharedservice : SharedService ,
       private _fuseConfirmationService: FuseConfirmationService,
    private _companysecrvice : CompanyService
   )
    {}

   openAddEditCompany(){
    this._dialog.open(AddEditCompanyComponent)
   }


    ngOnInit(): void {
  this.sharedservice .currentcompany.subscribe((companies: Company[]) => {
    this.companies = companies;
    this.dataSource = new MatTableDataSource<Company>(this.companies); // Update the data source for the table
    this.get();
  });
}


    get() {
    // Call the getUsersWithAuthorization method to fetch users with authentication
    const token = localStorage.getItem('token'); // Retrieve the token from storage
    this._companysecrvice.getCompanyWithAuthorization(token).subscribe(
      res => {
        this.companies = res;
        console.log(res);
      },
      error => {
        // Handle the error here
        console.error(error);
      }
    );
    }
      deleteSelectedCompany(): void
      {
          // Open the confirmation dialog
          const confirmation = this._fuseConfirmationService.open({
              title  : 'Delete Company',
              message: 'Are you sure you want to remove this company? This action cannot be undone!',
              actions: {
                  confirm: {
                      label: 'Delete'
                  }
              }
          });

          // Subscribe to the confirmation dialog closed action
          confirmation.afterClosed().subscribe((result) => {

              // If the confirm button pressed...
              if ( result === 'confirmed' )
              {




              }
          });
      }

}
