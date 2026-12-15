import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { OverlayModule } from '@angular/cdk/overlay';
import { PortalModule } from '@angular/cdk/portal';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NotificationsComponent } from 'app/layout/notifications/notifications.component';
import { SharedModule } from 'app/shared/shared.module';
import { NotificationsService } from 'app/layout/notifications/notifications.service';
@NgModule({
    declarations: [
        NotificationsComponent,
    ],
    imports     : [
        RouterModule,
        OverlayModule,
        PortalModule,
        MatButtonModule,
        MatIconModule,
        MatTooltipModule,
        SharedModule,

    ],
    exports     : [
        NotificationsComponent
    ],
     providers: [
        NotificationsService
    ],
})
export class NotificationsModule
{
}
