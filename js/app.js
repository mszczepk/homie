async function main() {
    try {
        console.log('Starting Homie app initialization...');
        
        const authModule = await import('./auth.js');
        const { auth } = authModule;
        
        console.log('Auth module loaded, calling init...');
        await auth.init();
        console.log('Auth initialized successfully');
    } catch (error) {
        console.error('Application initialization failed:', error);
        console.error('Error details:', error.stack);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', main);
} else {
    main();
}
