import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AddEditRoleComponent } from './add-edit-role/add-edit-role.component';
import { Router } from '@angular/router';
import { UntypedFormBuilder, UntypedFormControl, FormBuilder, FormGroup } from '@angular/forms';
import { FuseConfirmationService } from '@fuse/services/confirmation';
import { RoleService } from './role.service' ;
import { MatTableDataSource } from '@angular/material/table'; 
import { Role } from './role.model';
import { SharedService } from  './shared/shared.service' ;
import { UpdateFormComponent } from './update-form/update-form.component';
interface Product {
  name: string;
}

@Component({
  selector: 'role',
  templateUrl: './role.component.html',
  styleUrls: ['./role.component.scss']
})
export class RoleComponent implements OnInit{
    roleForm: FormGroup;
  roles: Role[] = [];
  searchInputControl: UntypedFormControl = new UntypedFormControl();
    isLoading: boolean = false;
    selectedRole: Role;
    dataSource: MatTableDataSource<Role>;

 constructor (private _dialog:MatDialog,
  private _formBuilder: UntypedFormBuilder,
     private router: Router,
  private _roleservice: RoleService ,
     private _fuseConfirmationService: FuseConfirmationService,
 private _sharedservice : SharedService )
  {}

 openAddEditRole(){
  this._dialog.open(AddEditRoleComponent)
 }
  editRole(role: Role): void {
      this.selectedRole = role; // Set the selected user
  //    this.populateFormWithSelectedRole();
    this.openEditDialog(this.selectedRole); // Open the dialog with the populated user form
  }
  openEditDialog(role: Role): void {
    this.selectRole(role); // Call the selectUser() method with the selected user
    const dialogRef = this._dialog.open(UpdateFormComponent, {
      width: '100%',
      maxWidth: '600px',
      data: { selectedRole: this.selectedRole },
    });

    dialogRef.afterClosed().subscribe(() => {
        this.selectedRole = undefined;
        this.roleForm.reset();
    });
  }
  /* populateFormWithSelectedRole(): void {
  if (this.selectedRole) {
    this.roleForm.patchValue({
      name: this.selectedRole.name || '',
     
    });
  }
}*/

  ngOnInit(): void
  {
      this._sharedservice.currentrole.subscribe((roles: Role[]) => {
          this.roles = roles; 
          this.dataSource = new MatTableDataSource<Role>(this.roles); 
          this.get()
      });
    }
     get() {
    // Call the getUsersWithAuthorization method to fetch users with authentication
    const token = localStorage.getItem('token'); // Retrieve the token from storage
    this._roleservice.getRoleWithAuthorization(token).subscribe(
      res => {
        this.roles = res;
        console.log(res);
      },
      error => {
        // Handle the error here
        console.error(error);
      }
    );
  }

    
deleteSelectedRole(): void {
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
      const roleId = this.selectedRole?.id; // Assign the ID of the selected user

      if (roleId) {
        this._roleservice.deleteRole(roleId).subscribe(
          () => {
            const index = this.roles.findIndex(user => user.id === roleId);
            if (index !== -1) {
              this.roles.splice(index, 1);
              // Update the user list in the shared service
              this._sharedservice.updateRole(this.roles);
            } else {
              console.error(`User with id ${roleId} not found in the users list`);
            }
          },
          (error) => {
            console.error('Error deleting user:', error);
            // Handle the error accordingly
          }
        );
      } else {
        console.error('No role selected');
      }
    }
  });
}
    selectRole(role: Role): void {
    this.selectedRole = role;
  }

}
