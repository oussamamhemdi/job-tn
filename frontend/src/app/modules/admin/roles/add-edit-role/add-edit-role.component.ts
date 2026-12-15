import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RoleService } from '../role.service';
import { DialogRef } from '@angular/cdk/dialog';
import { MatDialogRef } from '@angular/material/dialog';
import { SharedService } from '../shared/shared.service';
import { Role } from '../role.model';
@Component({
    selector: 'app-add-edit-role',
    templateUrl: './add-edit-role.component.html',
    styleUrls: ['./add-edit-role.component.scss']
})
export class AddEditRoleComponent {
    roleForm: FormGroup;

    constructor(private _fb: FormBuilder, private _roleService: RoleService, private dialogRef: MatDialogRef<AddEditRoleComponent>,private _sharedService:SharedService) {
        this.roleForm = this._fb.group({
            name: '',
        });
    }

    onSubmit() {
        const newRole: Role = {
            id: 1,
            name: this.roleForm.value.name,
        };
        if (this.roleForm.valid) {
            this._roleService.addRole(this.roleForm.value).subscribe({
                next: (response: any) => {
                    console.log(response);
                    alert('Role added');
                    this.roleForm.reset();
                    this._sharedService.addRole(newRole) // Set the shared user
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
