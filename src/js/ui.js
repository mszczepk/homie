import { Categories } from './config.js';

export const ui = {
    currentEditIndex: null,
    authModule: null,
    expensesModule: null,

    setAuthModule(auth) {
        this.authModule = auth;
    },

    setExpensesModule(expenses) {
        this.expensesModule = expenses;
    },

    async init() {
        this.setupEventListeners();
        this.populateCategorySelect();
        await this.loadExpenses();
    },

    setupEventListeners() {
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const page = e.target.dataset.page;
                if (page === 'expenses') {
                    this.switchPage(page);
                    await this.loadExpenses();
                } else {
                    this.switchPage(page);
                }
            });
        });

        document.getElementById('logout-btn').addEventListener('click', async () => {
            if (this.authModule) {
                this.authModule.logout();
            }
        });

        document.getElementById('add-expense-btn').addEventListener('click', () => this.openExpenseForm());

        const modal = document.getElementById('expense-modal');
        document.querySelector('.modal-close').addEventListener('click', () => modal.close());
        document.getElementById('modal-cancel').addEventListener('click', () => modal.close());

        document.getElementById('expense-form').addEventListener('submit', (e) => this.handleFormSubmit(e));
        document.getElementById('btn-delete').addEventListener('click', () => this.deleteExpense());
    },

    switchPage(page) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

        document.getElementById(`${page}-page`).classList.add('active');
        document.querySelector(`[data-page="${page}"]`).classList.add('active');
    },

    populateCategorySelect() {
        const select = document.getElementById('expense-category');
        Categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            select.appendChild(option);
        });
    },

    async loadExpenses() {
        try {
            await this.expensesModule.load();
            await this.renderExpenseList();
        } catch (error) {
            this.showError(`Failed to load expenses: ${error.message}`);
        }
    },

    async renderExpenseList() {
        const list = document.getElementById('expense-list');
        const allExpenses = this.expensesModule.getAll();

        if (allExpenses.length === 0) {
            list.innerHTML = '<div class="empty-state">No expenses yet. Add one to get started.</div>';
            return;
        }

        list.innerHTML = allExpenses.map((expense, index) => `
            <div class="expense-item" data-index="${index}">
                <div class="expense-item-info">
                    <div class="expense-item-date">${expense.date}</div>
                    <div class="expense-item-description">${expense.description || '(no description)'}</div>
                    <span class="expense-item-category">${expense.category}</span>
                </div>
                <div class="expense-item-amount">${expense.amount.toFixed(2)} ${expense.currency}</div>
            </div>
        `).join('');

        list.querySelectorAll('.expense-item').forEach(item => {
            item.addEventListener('click', async () => this.editExpense(parseInt(item.dataset.index)));
        });
    },

    openExpenseForm() {
        this.currentEditIndex = null;
        document.getElementById('modal-title').textContent = 'Add Expense';
        document.getElementById('btn-delete').style.display = 'none';

        const today = new Date().toISOString().split('T')[0];
        document.getElementById('expense-date').value = today;
        document.getElementById('expense-amount').value = '';
        document.getElementById('expense-currency').value = 'PLN';
        document.getElementById('expense-multiplier').value = '1.0';
        document.getElementById('expense-category').value = Categories[0];
        document.getElementById('expense-description').value = '';

        document.getElementById('expense-modal').showModal();
    },

    async editExpense(index) {
        this.currentEditIndex = index;
        const expense = this.expensesModule.getAll()[index];

        document.getElementById('modal-title').textContent = 'Edit Expense';
        document.getElementById('btn-delete').style.display = 'block';

        document.getElementById('expense-date').value = expense.date;
        document.getElementById('expense-amount').value = expense.amount;
        document.getElementById('expense-currency').value = expense.currency;
        document.getElementById('expense-multiplier').value = expense.multiplier;
        document.getElementById('expense-category').value = expense.category;
        document.getElementById('expense-description').value = expense.description;

        document.getElementById('expense-modal').showModal();
    },

    async handleFormSubmit(e) {
        e.preventDefault();
        const { generateId } = await import('./config.js');

        const existingExpense = this.currentEditIndex !== null ? this.expensesModule.getAll()[this.currentEditIndex] : null;
        const expense = {
            id: existingExpense ? existingExpense.id : generateId(),
            date: document.getElementById('expense-date').value,
            amount: parseFloat(document.getElementById('expense-amount').value),
            currency: document.getElementById('expense-currency').value,
            multiplier: parseFloat(document.getElementById('expense-multiplier').value),
            category: document.getElementById('expense-category').value,
            description: document.getElementById('expense-description').value
        };

        try {
            const allExpenses = this.expensesModule.getAll();

            if (this.currentEditIndex !== null) {
                this.expensesModule.update(this.currentEditIndex, expense);
            } else {
                this.expensesModule.add(expense);
            }

            await this.expensesModule.save(allExpenses);
            this.renderExpenseList();
            this.showSuccess('Expense saved successfully');
            document.getElementById('expense-modal').close();
        } catch (error) {
            this.showError(`Failed to save expense: ${error.message}`);
        }
    },

    async deleteExpense() {
        if (this.currentEditIndex === null) return;
        if (!confirm('Are you sure you want to delete this expense?')) return;

        try {
            const allExpenses = this.expensesModule.getAll();
            this.expensesModule.delete(this.currentEditIndex);
            await this.expensesModule.save(allExpenses);
            this.renderExpenseList();
            this.showSuccess('Expense deleted successfully');
            document.getElementById('expense-modal').close();
        } catch (error) {
            this.showError(`Failed to delete expense: ${error.message}`);
        }
    },

    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification show ${type}`;
        setTimeout(() => notification.classList.remove('show'), 3000);
    },

    showError(message) {
        this.showNotification(message, 'error');
    },

    showSuccess(message) {
        this.showNotification(message, 'success');
    }
};
