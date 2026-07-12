import { GOOGLE_CLIENT_ID } from './config.js';

export const auth = {
    accessToken: null,
    user: null,
    showAppCallback: null,

    async init() {
        await this.waitForGoogleAPI();
        
        window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: (response) => this.handleCredentialResponse(response)
        });

        window.google.accounts.id.renderButton(
            document.getElementById('google-signin-button'),
            { theme: 'outline', size: 'large' }
        );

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

    handleCredentialResponse(response) {
        this.accessToken = response.credential;
        const decoded = this.decodeJwt(response.credential);
        this.user = decoded;
        localStorage.setItem('auth_token', response.credential);
        this.showApp().catch(error => console.error('Failed to show app:', error));
    },

    decodeJwt(token) {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map((c) => {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    },

    isAuthenticated() {
        const token = localStorage.getItem('auth_token');
        if (token) {
            this.accessToken = token;
            try {
                const decoded = this.decodeJwt(token);
                if (decoded.exp * 1000 > Date.now()) {
                    this.user = decoded;
                    return true;
                }
            } catch (e) {
                // Invalid token
            }
            localStorage.removeItem('auth_token');
        }
        return false;
    },

    getAccessToken() {
        return this.accessToken;
    },

    logout() {
        this.accessToken = null;
        this.user = null;
        localStorage.removeItem('auth_token');
        localStorage.removeItem('homie_folder_id');
        localStorage.removeItem('homie_folder_name');
        window.google.accounts.id.disableAutoSelect();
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
