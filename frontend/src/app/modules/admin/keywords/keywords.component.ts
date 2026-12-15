import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AddEditKeywordComponent } from './add-edit-keyword/add-edit-keyword.component';
import { Router } from '@angular/router';
import { UntypedFormBuilder, UntypedFormControl } from '@angular/forms';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import { keyword } from './keywords.model';
import { SharedService } from './shared/shared.service';
import {KeywordService} from './keywords.service'
@Component({
  selector: 'app-keywords',
  templateUrl: './keywords.component.html',
  styleUrls: ['./keywords.component.scss']
})
export class KeywordsComponent implements OnInit {
searchInputControl: UntypedFormControl = new UntypedFormControl();
    isLoading: boolean = false;
    keywords: keyword[] = [];

 constructor (private _dialog:MatDialog,
  private _formBuilder: UntypedFormBuilder,
  private router : Router,
     private _fuseConfirmationService: FuseConfirmationService,
     private _service : SharedService ,
   private _servicekeyword:KeywordService
 )
  {}

 openAddEditKeyword(){
  this._dialog.open(AddEditKeywordComponent)
 }


  ngOnInit(): void
  {
      this._service.currentuser.subscribe((keywords: keyword[]) => {
          this.keywords = keywords;
          this.get();
          });
      }

    get() {
    // Call the getUsersWithAuthorization method to fetch users with authentication
    const token = localStorage.getItem('token'); // Retrieve the token from storage
    this._servicekeyword.getKeywordWithAuthorization(token).subscribe(
      res => {
        this.keywords = res;
        console.log(res);
      },
      error => {
        // Handle the error here
        console.error(error);
      }
    );
    }


    deleteSelectedKeyword(): void
    {
        // Open the confirmation dialog
        const confirmation = this._fuseConfirmationService.open({
            title  : 'Delete Store',
            message: 'Are you sure you want to remove this keyword? This action cannot be undone!',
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
