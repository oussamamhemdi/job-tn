import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from 'app/core/auth/auth.service'; // Replace 'path-to-your-auth-service' with the actual path to your AuthService
import {
    FormBuilder,
    FormGroup,
    Validators,
    FormControl,
} from '@angular/forms';
import { User } from '../user.model';
import { UserService } from '../user.service';
import { Router } from '@angular/router';

// import { Subject, takeUntil } from 'rxjs';
/** Error when invalid control is dirty, touched, or submitted. */
@Component({
    selector: 'app-profile',
    templateUrl: './profile.component.html',
    styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent {
    emailFormControl = new FormControl('', [
        Validators.required,
        Validators.email,
    ]);
    selectedUser: User;
    userForm: FormGroup;
    isScreenSmall: boolean;
    isLoading: boolean = false;
    loggedInUser: User | null = null;
    users: User[] = [];
    constructor(
        private http: HttpClient,
        private _fb: FormBuilder,
        private _userService: UserService,
        private authService: AuthService,
        private router: Router
    ) {}
    host = 'localhost'; // Replace with your actual host
    port = '8080';

    ngOnInit(): void {
        this.initializeForm();
    }
    initializeForm(): void {
        const signInResponse = this.authService.getSignInResponse();
        this.userForm = this._fb.group({
            fullName: [signInResponse.user.name, Validators.required],
            email: [
                { value: signInResponse.user.email, disabled: true },
                [(Validators.required, Validators.email)],
            ],
        });
    }
    goBack(): void {
        this.router.navigate(['../']);
    }
    updateUser(): void {}
}
