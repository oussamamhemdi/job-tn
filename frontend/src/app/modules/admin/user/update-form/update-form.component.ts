import { Component, OnInit ,Inject} from '@angular/core';
import { User } from '../user.model';
import { FormBuilder, FormGroup } from '@angular/forms';
import { UserService } from '../user.service';
import { Validators } from '@angular/forms';
import { SharedService } from '../shared/shared.service';
import { MatDialogRef, MatDialog ,MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-update-form',
  templateUrl: './update-form.component.html',
  styleUrls: ['./update-form.component.scss']
})
export class UpdateFormComponent implements OnInit {
  users: User[] = [];
  userForm: FormGroup;
  selectedUser: User;

    constructor(
    @Inject(MAT_DIALOG_DATA) public data: { selectedUser: User },
    private _fb: FormBuilder,
    private _dialog: MatDialog,
    private _userService: UserService,
    private dialogRef: MatDialogRef<UpdateFormComponent>,
    private _sharedService: SharedService
    ) {
    this.selectedUser = data.selectedUser;
    this.userForm = this._fb.group({
      name: '',
      email: '',
      password: ['', [Validators.required, Validators.minLength(6)]] ,
      role: '',
      company: ''
    });
    }

    ngOnInit(): void {

      this.populateFormWithSelectedUser();
     console.log(this.selectedUser);
  }

  populateFormWithSelectedUser(): void {
  if (this.selectedUser) {
    this.userForm.patchValue({
      name: this.selectedUser.name || '',
      email: this.selectedUser.email || '',
      role: this.selectedUser.role || '',
      company: this.selectedUser.company || ''
    });
  }
}

  onSubmit() {
    const updatedUser: User = {
      id: this.selectedUser?.id,
      name: this.userForm.value.name,
      email: this.userForm.value.email,
      password: this.userForm.value.password,
      role: this.userForm.value.role,
      company: this.userForm.value.company
    };

    if (this.userForm.valid) {
      this._userService.updateUser(updatedUser).subscribe(
        () => {
          const index = this.users.findIndex(user => user.id === updatedUser.id);
          if (index !== -1) {
            this.users[index] = updatedUser;
            // Update the user list in the shared service
             // this._sharedService.updateUserList(updatedUser[index]); // Update the user list in the user component
          }
          this._sharedService.updateUserList([updatedUser]);
          alert('User updated');
          this.dialogRef.close();
        },
        error => {
          console.error('Error updating user:', error);
        }
      );
    }
  }

  onCloseClick(): void {
    this.dialogRef.close();
  }
}
