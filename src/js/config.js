export const GOOGLE_CLIENT_ID = '816755780087-03s60bej3uqu4rm5vk3q9e6lgr7uf2vk.apps.googleusercontent.com';

export const Categories = [
    'Food',
    'Car',
    'Home',
    'Entertainment',
    'Health',
    'Travel',
    'Bills',
    'Shopping',
    'Other'
];

export const CSV_HEADERS = ['id', 'date', 'amount', 'currency', 'multiplier', 'category', 'description'];

export const LocalStorage = {
    FOLDER_ID: 'homie_folder_id',
    FOLDER_NAME: 'homie_folder_name'
};

export function generateId() {
    return 'exp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}
