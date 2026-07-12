export const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID_HERE';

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
