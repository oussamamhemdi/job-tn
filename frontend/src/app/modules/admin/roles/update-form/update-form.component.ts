import { Component, OnInit ,Inject} from '@angular/core';
import { Role } from '../role.model';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RoleService } from '../role.service';
import { Validators } from '@angular/forms';
import { SharedService } from '../shared/shared.service';
import { MatDialogRef, MatDialog ,MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-update-form',
  templateUrl: './update-form.component.html',
  styleUrls: ['./update-form.component.scss']
})
export class UpdateFormComponent {
roles: Role[] = [];
  roleForm: FormGroup;
  selectedRole: Role;

    constructor(
    @Inject(MAT_DIALOG_DATA) public data: { selectedRole: Role },
    private _fb: FormBuilder,
    private _dialog: MatDialog,
    private _roleService: RoleService,
    private dialogRef: MatDialogRef<UpdateFormComponent>,
    private _sharedService: SharedService
    ) {
    this.selectedRole = data.selectedRole;
    this.roleForm = this._fb.group({
      name: '',
    });
    }

    ngOnInit(): void {

      this.populateFormWithSelectedRole();
     console.log(this.selectedRole);
  }

  populateFormWithSelectedRole(): void {
  if (this.selectedRole) {
    this.roleForm.patchValue({
      name: this.selectedRole.name || '',
    });
  }
  }
    updateRoleList(updatedRole: Role): void {
  const index = this.roles.findIndex(role => role.id === updatedRole.id);
  if (index !== -1) {
    this.roles[index] = updatedRole;
  }
}

  onSubmit() {
    const updatedRole: Role = {
      id: this.selectedRole?.id,
      name: this.roleForm.value.name,
    };

    if (this.roleForm.valid) {
      this._roleService.updateRole(updatedRole).subscribe(
        () => {
          const index = this.roles.findIndex(role => role.id === updatedRole.id);
          if (index !== -1) {
            this.roles[index] = updatedRole;
            // Update the user list in the shared service
             // this._sharedService.updateUserList(updatedUser[index]); // Update the user list in the user component
          }
          this._sharedService.updateRoleList([updatedRole]);
          alert('Role updated');
          this.dialogRef.close();
        },
        error => {
          console.error('Error updating Role:', error);
        }
      );
    }
  }

  onCloseClick(): void {
    this.dialogRef.close();
  }
}
