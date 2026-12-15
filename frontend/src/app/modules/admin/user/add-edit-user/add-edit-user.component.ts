import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { UserService } from '../user.service';
import { DialogRef } from '@angular/cdk/dialog';
import { MatDialogRef } from '@angular/material/dialog';
import { SharedService } from '../shared/shared.service';
import { User } from '../user.model';
@Component({
  selector: 'app-add-edit-user',
  templateUrl: './add-edit-user.component.html',
  styleUrls: ['./add-edit-user.component.scss']
})
export class AddEditStoreComponent {
  userForm : FormGroup;

  constructor(private _fb:FormBuilder, private _userService: UserService, private dialogRef: MatDialogRef<AddEditStoreComponent> , private _sharedService: SharedService)
  {
    this.userForm = this._fb.group({
      name: '',
      email: '',
      password: '',
      role: '',
      company: ''
    });
  }

    onSubmit() {
        const newUser: User = {
            id: 1,
            name: this.userForm.value.name,
            password: this.userForm.value.password,
            email: this.userForm.value.email,
            role:this.userForm.value.role ,
            company: this.userForm.value.company,
        };
  if (this.userForm.valid) {
    this._userService.addUser(this.userForm.value).subscribe({
      next: (response: any) => {
        console.log(response);
        alert('User added');
        this.userForm.reset();
        this._sharedService. addUser(newUser) // Set the shared user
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
