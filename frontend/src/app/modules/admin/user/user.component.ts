import { Component, OnInit, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AddEditStoreComponent } from './add-edit-user/add-edit-user.component';
import { Router } from '@angular/router';
import { UntypedFormBuilder, UntypedFormControl } from '@angular/forms';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import { MatTableDataSource } from '@angular/material/table';
import { UserService } from './user.service';
import { Validators } from '@angular/forms';
import { User } from './user.model';
import { FormBuilder, FormGroup } from '@angular/forms';
import { SharedService } from './shared/shared.service';
import { ActivatedRoute } from '@angular/router';
import { UpdateFormComponent } from './update-form/update-form.component';


@Component({
  selector: 'user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.scss']
})
export class UserComponent implements OnInit{
    userForm: FormGroup;
    users: User[] = [];
    searchControl: UntypedFormControl = new UntypedFormControl();
    isLoading: boolean = false;
    selectedUser: User;
    filteredUsers: User[] = [];
    dataSource: MatTableDataSource<User>;
    searchQuery: string = '';
    searchResults: User[];
    @Input() minLength: number = 2;
    @Input() appearance: 'basic' | 'bar' = 'basic';

 constructor (private _dialog:MatDialog,
     private _formBuilder: UntypedFormBuilder,
     private router: Router,
   //  private update : UpdateFormComponent ,
  private _userService: UserService ,
     private _fuseConfirmationService: FuseConfirmationService,
     private dataService: SharedService,
     private _fb: FormBuilder ,
 private route: ActivatedRoute)
 {
     this.userForm = this._fb.group({
      name: '',
      email: '',
      password: ['', [Validators.required, Validators.minLength(6)]] ,
      role: '',
      company: ''
    });
  }

 openAddEditUser(){
  this._dialog.open(AddEditStoreComponent)
 }
  editUser(user: User): void {
      this.selectedUser = user; // Set the selected user
      this.populateFormWithSelectedUser();
    this.openEditDialog(this.selectedUser); // Open the dialog with the populated user form
  }
  openEditDialog(user: User): void {
    this.selectUser(user); // Call the selectUser() method with the selected user
    const dialogRef = this._dialog.open(UpdateFormComponent, {
      width: '100%',
      maxWidth: '600px',
      data: { selectedUser: this.selectedUser },
    });

    dialogRef.afterClosed().subscribe(() => {
        this.selectedUser = undefined;
        this.userForm.reset();
    });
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
updateUserList(updatedUser: User): void {
  const index = this.users.findIndex(user => user.id === updatedUser.id);
  if (index !== -1) {
    this.users[index] = updatedUser;
  }
}
ngOnInit(): void {
  this.dataService.currentuser.subscribe((users: User[]) => {
    this.users = users;
    this.dataSource = new MatTableDataSource<User>(this.users); // Update the data source for the table
    this.get();
    // Add any other logic related to user data initialization here
  });
}

    get() {
    // Call the getUsersWithAuthorization method to fetch users with authentication
    const token = localStorage.getItem('token'); // Retrieve the token from storage
    this._userService.getUsersWithAuthorization(token).subscribe(
      res => {
        this.users = res;
        console.log(res);
      },
      error => {
        // Handle the error here
        console.error(error);
      }
    );
    }
    
    
search(query: string): void {
  console.log('Search query:', query);
  this.searchQuery = query; // Store the search query in the component
 if (query && query.length >= this.minLength) {
  this._userService.searchUsers(query).subscribe(
    (results: User[]) => {
      console.log('Search results:', results);
      const filteredResults = results.filter(user => user.name.toLowerCase().includes(query.toLowerCase()));
      this.users = filteredResults; // Update the users array with filtered results
      this.dataSource = new MatTableDataSource<User>(this.users); // Update the data source for the table
    },
    (error: any) => {
      console.error('Error searching users:', error);
    }
  );
} else {
  // Clear search results
  this.users = []; // Or you can restore the original users array here
  this.dataSource = new MatTableDataSource<User>(this.users); // Update the data source for the table
}

}


deleteSelectedUser(): void {
  const confirmation = this._fuseConfirmationService.open({
    title: 'Delete User',
    message: 'Are you sure you want to remove this user? This action cannot be undone!',
    actions: {
      confirm: {
        label: 'Delete'
      }
    }
  });

  confirmation.afterClosed().subscribe((result) => {
    if (result === 'confirmed') {
      const userId = this.selectedUser?.id; // Assign the ID of the selected user

      if (userId) {
        this._userService.deleteUser(userId).subscribe(
          () => {
            const index = this.users.findIndex(user => user.id === userId);
            if (index !== -1) {
              this.users.splice(index, 1);
              // Update the user list in the shared service
              this.dataService.updateUser(this.users);
            } else {
              console.error(`User with id ${userId} not found in the users list`);
            }
          },
          (error) => {
            console.error('Error deleting user:', error);
            // Handle the error accordingly
          }
        );
      } else {
        console.error('No user selected');
      }
    }
  });
}
    selectUser(user: User): void {
    this.selectedUser = user;
  }

}
