import { Component } from '@angular/core';
import { FormBuilder, FormGroup , Validators, ValidatorFn, } from '@angular/forms';
import { KeywordService } from '../keywords.service';
import { DialogRef } from '@angular/cdk/dialog';
import { MatDialogRef } from '@angular/material/dialog';
import { keyword } from '../keywords.model';
import { SharedService } from  '../shared/shared.service';;
@Component({
  selector: 'app-add-edit-keyword',
  templateUrl: './add-edit-keyword.component.html',
  styleUrls: ['./add-edit-keyword.component.scss']
})
export class AddEditKeywordComponent {
    keywordForm: FormGroup;
     errorMessage: string = '';

  constructor(private _fb:FormBuilder, private _keywordService: KeywordService, private dialogRef: MatDialogRef<AddEditKeywordComponent>,private _sharedservice:SharedService )
  {
      this.keywordForm = this._fb.group({
      id: '' ,
      name: ['',Validators.required],
      company:''


    });
  }
    clearErrorMessage() {
        this.errorMessage = '';
    }
    onSubmit() {
        const newkeyword: keyword= {
            id: 1,
            name: this.keywordForm.value.name,
            company:this.keywordForm.value.company
        };
  if (this.keywordForm.valid) {
    this._keywordService.addkeyword(this.keywordForm.value).subscribe({
      next: (response: any) => {
        console.log(response);
        alert('User added');
        this.keywordForm.reset();
        this._sharedservice. addUser(newkeyword) // Set the shared user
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
