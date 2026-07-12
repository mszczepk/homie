async function main() {
    try {
        const { auth } = await import('./auth.js');
        await auth.init();
    } catch (error) {
        console.error('Application initialization failed:', error);
    }
}

document.addEventListener('DOMContentLoaded', main);
