import { auth } from './auth.js';
import { drive } from './drive.js';
import { ui } from './ui.js';
import { expenses } from './expenses.js';

console.log('App module loaded');

async function initializeApp() {
    console.log('Starting Homie initialization...');
    try {
        // Pass module references to avoid circular imports
        ui.setAuthModule(auth);
        ui.setExpensesModule(expenses);
        
        // Initialize drive first
        await drive.init();
        
        // Set up the callback for when user signs in
        auth.setShowAppCallback(async () => {
            console.log('User signed in, initializing UI...');
            drive.ensureFolderSelected();
            await ui.init();
        });
        
        // Initialize auth
        console.log('Initializing auth...');
        await auth.init();
        
        console.log('App initialized successfully');
    } catch (error) {
        console.error('Failed to initialize:', error);
        console.error('Stack:', error.stack);
    }
}

// Start when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}
