import { GOOGLE_CLIENT_ID } from './config.js';

export const auth = {
    accessToken: null,
    user: null,
    showAppCallback: null,

    async init() {
        await this.waitForGoogleAPI();
        
        const scopes = 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email';
        
        // Initialize OAuth 2.0 code client for sign-in with scopes
        this.codeClient = google.accounts.oauth2.initCodeClient({
            client_id: GOOGLE_CLIENT_ID,
            scope: scopes,
            ux_mode: 'popup',
            callback: (response) => this.handleCodeResponse(response),
        });

        // Create sign-in button manually
        const signinBtn = document.getElementById('google-signin-button');
        if (signinBtn) {
            signinBtn.innerHTML = '<button style="padding: 8px 24px; font-size: 16px; cursor: pointer; border: 1px solid #dadce0; border-radius: 4px; background: white;">Sign in with Google</button>';
            signinBtn.querySelector('button').addEventListener('click', () => {
                this.codeClient.requestCode();
            });
        }

        if (this.isAuthenticated()) {
            await this.showApp();
        } else {
            this.showAuth();
        }
    },

    setShowAppCallback(callback) {
        this.showAppCallback = callback;
    },

    waitForGoogleAPI() {
        return new Promise((resolve) => {
            if (window.google && window.google.accounts) {
                resolve();
            } else {
                const checkInterval = setInterval(() => {
                    if (window.google && window.google.accounts) {
                        clearInterval(checkInterval);
                        resolve();
                    }
                }, 100);
                setTimeout(() => {
                    clearInterval(checkInterval);
                    resolve();
                }, 5000);
            }
        });
    },

    handleCodeResponse(response) {
        if (response.code) {
            console.log('Got authorization code');
            this.accessToken = response.code;
            console.log('Authorization successful');
            this.showApp().catch(error => console.error('Failed to show app:', error));
        } else if (response.error) {
            console.error('Authorization error:', response.error);
        }
    },

    isAuthenticated() {
        return !!this.accessToken;
    },

    getAccessToken() {
        return this.accessToken;
    },

    logout() {
        this.accessToken = null;
        this.user = null;
        localStorage.removeItem('homie_folder_id');
        localStorage.removeItem('homie_folder_name');
        this.showAuth();
    },

    showAuth() {
        document.getElementById('auth-container').classList.remove('hidden');
        document.getElementById('app-container').classList.add('hidden');
    },

    async showApp() {
        document.getElementById('auth-container').classList.add('hidden');
        document.getElementById('app-container').classList.remove('hidden');
        
        if (this.showAppCallback) {
            try {
                await this.showAppCallback();
            } catch (error) {
                console.error('Failed to initialize app:', error);
            }
        }
    }
};
