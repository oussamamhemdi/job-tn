import { NgModule } from '@angular/core';
import { Route, RouterModule } from '@angular/router';
import { RoleComponent } from './role.component';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRippleModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SharedModule } from 'app/shared/shared.module';
import { AddEditRoleComponent } from './add-edit-role/add-edit-role.component';
import { UpdateFormComponent } from './update-form/update-form.component';



const storeRoutes: Route[] = [
  {
      path     : '',
      component: RoleComponent
  }
];

@NgModule({
  declarations: [
    RoleComponent,
    AddEditRoleComponent,
    UpdateFormComponent

  ],
  imports: [
    RouterModule.forChild(storeRoutes),
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatRippleModule,
    MatSortModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatTooltipModule,
    SharedModule
  ]
})
export class RoleModule {

}
