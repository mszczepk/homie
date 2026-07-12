export const expenses = {
    list: [],

    async load() {
        try {
            const { drive } = await import('./drive.js');
            this.list = await drive.downloadExpenses();
            this.list.sort((a, b) => new Date(b.date) - new Date(a.date));
        } catch (error) {
            const { ui } = await import('./ui.js');
            ui.showError(`Failed to load expenses: ${error.message}`);
        }
    },

    async save(updatedList) {
        try {
            const { drive } = await import('./drive.js');
            await drive.uploadExpenses(updatedList);
            this.list = updatedList;
        } catch (error) {
            const { ui } = await import('./ui.js');
            ui.showError(`Failed to save expenses: ${error.message}`);
            throw error;
        }
    },

    add(expense) {
        this.list.push(expense);
        this.list.sort((a, b) => new Date(b.date) - new Date(a.date));
    },

    update(index, expense) {
        this.list[index] = expense;
        this.list.sort((a, b) => new Date(b.date) - new Date(a.date));
    },

    delete(index) {
        this.list.splice(index, 1);
    },

    getAll() {
        return this.list;
    },

    findByDate(date) {
        return this.list.filter(e => e.date === date);
    }
};
