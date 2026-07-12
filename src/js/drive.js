import { LocalStorage } from './config.js';

const DRIVE_API = 'https://www.googleapis.com/drive/v3';

export const drive = {
    folderId: null,
    folderName: null,

    async init() {
        this.folderId = localStorage.getItem(LocalStorage.FOLDER_ID);
        this.folderName = localStorage.getItem(LocalStorage.FOLDER_NAME);
    },

    ensureFolderSelected() {
        if (!this.folderId) {
            this.showFolderSelectionDialog();
        }
    },

    showFolderSelectionDialog() {
        const modal = document.getElementById('folder-select-modal');
        modal.showModal();

        const pickBtn = document.getElementById('pick-folder-btn');
        pickBtn.onclick = () => this.openFolderPicker();
    },

    async openFolderPicker() {
        const { auth } = await import('./auth.js');
        const token = auth.getAccessToken();

        const origin = window.location.origin;
        const redirectUri = `${origin}/oauth_callback.html`;

        const params = new URLSearchParams({
            client_id: 'YOUR_GOOGLE_CLIENT_ID_HERE',
            redirect_uri: redirectUri,
            response_type: 'code',
            scope: 'https://www.googleapis.com/auth/drive',
            access_type: 'offline'
        });

        window.open(
            `https://accounts.google.com/o/oauth2/v2/auth?${params}`,
            'folderPicker',
            'width=600,height=600'
        );
    },

    async setSelectedFolder(folderId, folderName) {
        this.folderId = folderId;
        this.folderName = folderName;
        localStorage.setItem(LocalStorage.FOLDER_ID, folderId);
        localStorage.setItem(LocalStorage.FOLDER_NAME, folderName);

        document.getElementById('folder-select-modal').close();
        await this.ensureYearlyFile();
        const { ui } = await import('./ui.js');
        await ui.loadExpenses();
    },

    async ensureYearlyFile() {
        const year = new Date().getFullYear();
        const fileName = `${year}.csv`;

        const existing = await this.findFile(fileName);
        if (!existing) {
            await this.createYearlyFile(fileName);
        }
    },

    async findFile(fileName) {
        const { auth } = await import('./auth.js');
        const token = auth.getAccessToken();
        const query = `name="${fileName}" and mimeType="text/csv" and trashed=false and "${this.folderId}" in parents`;

        try {
            const response = await fetch(
                `${DRIVE_API}/files?q=${encodeURIComponent(query)}&spaces=drive&fields=files(id,name)`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (!response.ok) throw new Error(`Drive API error: ${response.status}`);
            const data = await response.json();
            return data.files && data.files.length > 0 ? data.files[0] : null;
        } catch (error) {
            throw new Error(`Failed to find file: ${error.message}`);
        }
    },

    async createYearlyFile(fileName) {
        const { auth } = await import('./auth.js');
        const token = auth.getAccessToken();
        const header = 'id,date,amount,currency,multiplier,category,description\n';

        const metadata = {
            name: fileName,
            mimeType: 'text/csv',
            parents: [this.folderId]
        };

        const formData = new FormData();
        formData.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
        formData.append('file', new Blob([header], { type: 'text/csv' }));

        try {
            const response = await fetch(
                `${DRIVE_API}/files?uploadType=multipart&fields=id,name`,
                {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${token}` },
                    body: formData
                }
            );

            if (!response.ok) throw new Error(`Drive API error: ${response.status}`);
            return await response.json();
        } catch (error) {
            throw new Error(`Failed to create file: ${error.message}`);
        }
    },

    async downloadExpenses() {
        const year = new Date().getFullYear();
        const fileName = `${year}.csv`;

        try {
            const file = await this.findFile(fileName);
            if (!file) {
                await this.ensureYearlyFile();
                return [];
            }

            const { auth } = await import('./auth.js');
            const token = auth.getAccessToken();
            const response = await fetch(
                `${DRIVE_API}/files/${file.id}?alt=media`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (!response.ok) throw new Error(`Drive API error: ${response.status}`);
            const content = await response.text();
            const { csv } = await import('./csv.js');
            return csv.parse(content);
        } catch (error) {
            throw new Error(`Failed to download expenses: ${error.message}`);
        }
    },

    async uploadExpenses(expensesList) {
        const year = new Date().getFullYear();
        const fileName = `${year}.csv`;
        const { csv } = await import('./csv.js');
        const content = csv.stringify(expensesList);

        try {
            const file = await this.findFile(fileName);
            if (!file) throw new Error('Yearly file not found');

            const { auth } = await import('./auth.js');
            const token = auth.getAccessToken();
            const response = await fetch(
                `${DRIVE_API}/files/${file.id}?uploadType=media`,
                {
                    method: 'PATCH',
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'text/csv'
                    },
                    body: content
                }
            );

            if (!response.ok) throw new Error(`Drive API error: ${response.status}`);
            return await response.json();
        } catch (error) {
            throw new Error(`Failed to upload expenses: ${error.message}`);
        }
    }
};
