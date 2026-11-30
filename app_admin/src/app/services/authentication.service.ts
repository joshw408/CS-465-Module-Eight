import { Inject, Injectable } from '@angular/core';
import { BROWSER_STORAGE } from '../storage';
import { User } from '../models/user';
import { AuthResponse } from '../models/auth-response';
import { TripDataService } from '../services/trip-data.service';

@Injectable({
    providedIn: 'root'
})
export class AuthenticationService {

    // Setup storage and service access
    constructor(
        @Inject(BROWSER_STORAGE) private storage: Storage,
        private tripDataService: TripDataService
    ) { }

    // Variable to handle authentication responses
    authResp: AuthResponse = new AuthResponse();

    // Retrieve the stored JWT
    public getToken(): string {
        let out: any;
        out = this.storage.getItem('travlr-token');

        if (!out) {
            return '';
        }

        return out;
    }

    // Save the JWT to browser storage
    public saveToken(token: string): void {
        this.storage.setItem('travlr-token', token);
    }

    // Remove the JWT when logging out
    public logout(): void {
        this.storage.removeItem('travlr-token');
    }

    // Determine whether the user is logged in
    public isLoggedIn(): boolean {
        const token: string = this.getToken();

        if (token) {
            const payload = JSON.parse(atob(token.split('.')[1]));
            return payload.exp > (Date.now() / 1000);
        } else {
            return false;
        }
    }

    // Retrieve the current user
    public getCurrentUser(): User {
        const token: string = this.getToken();

        const { email, name } = JSON.parse(
            atob(token.split('.')[1])
        );

        return { email, name } as User;
    }

    // Login using the TripDataService
    public login(user: User, passwd: string): void {
        this.tripDataService.login(user, passwd)
            .subscribe({
                next: (value: any) => {
                    if (value) {
                        this.authResp = value;
                        this.saveToken(this.authResp.token);
                    }
                },
                error: (error: any) => {
                    console.log('Error: ' + error);
                }
            });
    }

    // Register a new user using the TripDataService
    public register(user: User, passwd: string): void {
        this.tripDataService.register(user, passwd)
            .subscribe({
                next: (value: any) => {
                    if (value) {
                        this.authResp = value;
                        this.saveToken(this.authResp.token);
                    }
                },
                error: (error: any) => {
                    console.log('Error: ' + error);
                }
            });
    }
}