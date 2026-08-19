import {LocalStorage} from './storage.js';

console.log('app loaded');

class Preferences {
   constructor(budgetId) {
      this.budgetId = budgetId;
   }
}

class Budget {
   constructor(id, name, currency, categories = []) {
      this.id = id;
      this.name = name;
      this.currency = currency;
      this.categories = categories;
   }
}

class Category {
   constructor(id, name) {
      this.id = id;
      this.name = name;
   }
}

function Expense({
   createdAt,
   budgetId,
   categoryId,
   amount,
   currency,
   multiplier = 1,
   description = "",
   id = crypto.randomUUID(),
}) {
   return {
      id,
      createdAt,
      budgetId,
      categoryId,
      amount,
      currency,
      multiplier,
      description,
   };
}

const app = {
   page: 'expenses',
   budget: new Budget(
      'b0',
      'domestic',
      'PLN',
      [
         new Category('c0', 'Food'),
         new Category('c1', 'House'),
         new Category('c2', 'Holidays'),
      ]
   ),
   year: new Date().getUTCFullYear().toString(),
   expense: null,
   storage: new LocalStorage(),
}

function route(sourceHtml) {
   app.page = sourceHtml.dataset.page;
   render();
}

function render() {
   renderNav();
   renderMain();
}

function renderNav() {
   document
      .querySelectorAll('nav button[data-page]')
      .forEach(buttonHtml => {
         buttonHtml.classList.toggle(
            'active',
            buttonHtml.dataset.page === app.page
         );
      });
}

function renderMain() {
   document
      .querySelectorAll('main > section')
      .forEach(sectionHtml => sectionHtml.hidden = true);

   switch (app.page) {
      case 'expenses':
         renderExpenses();
         break;
      case 'budgets':
         renderBudgets();
         break;
   }
}

function renderExpenses() {
   const sectionHtml = document.querySelector('#expenses-page');
   sectionHtml.hidden = false;

   renderExpenseList();
}

function renderExpenseList() {
   const expenses = app.storage.getExpenses(app.budget.id, [app.year]);

   console.log(expenses);
   const expenseList = document.querySelector('#expense-list');
   expenseList.replaceChildren();

   let i = 1;
   for (const expense of expenses) {
      const row = document.createElement("tr");
      expenseList.appendChild(row);

      const num = document.createElement("td");
      num.textContent = (i++).toString();
      row.appendChild(num);

      const date = document.createElement("td");
      date.textContent = expense.createdAt;
      row.appendChild(date);

      const category = document.createElement("td");
      category.textContent = app.budget.categories.find(category => category.id === expense.categoryId).name;
      row.appendChild(category);

      const amount = document.createElement("td");
      amount.textContent = expense.amount;
      row.appendChild(amount);

      const currency = document.createElement("td");
      currency.textContent = expense.currency;
      row.appendChild(currency);

      const description = document.createElement("td");
      description.textContent = expense.description;
      row.appendChild(description);

      const ops = document.createElement("td");
      row.appendChild(ops);

      const edit = document.createElement("button");
      edit.textContent = "Edit";
      edit.addEventListener("click", () => editExpense(expense));
      ops.appendChild(edit);

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", () => window.alert(`Delete expense: ${expense.id} - WIP`));
      ops.appendChild(deleteButton);
   }
}

function renderBudgets() {
   const sectionHtml = document.querySelector('#budgets-page');
   sectionHtml.hidden = false;
}

function editExpense(expense) {
   app.expense = expense;
   renderExpenseForm();
}

function clearExpenseForm() {
   app.expense = null;
   renderExpenseForm();
}

function addExpense(event) {
   event.preventDefault();

   const expenseFormHtml = event.currentTarget;
   const createdAt = expenseFormHtml.elements.createdAt.value;
   const budgetId = app.budget.id;
   const categoryId = app.budget.categories.find(category => category.id === expenseFormHtml.elements.category.value).id;
   const amount = expenseFormHtml.elements.amount.value;
   const currency = expenseFormHtml.elements.currency.value;
   const multiplier = expenseFormHtml.elements.multiplier.value;
   const description = expenseFormHtml.elements.description.value;

   if (app.expense === null) {
      const expense = Expense({
         createdAt,
         budgetId,
         categoryId,
         amount,
         currency,
         multiplier,
         description,
      });
      app.storage.putExpense(expense);
   } else {
      app.expense.createdAt = createdAt;
      app.expense.budgetId = budgetId;
      app.expense.categoryId = categoryId;
      app.expense.amount = amount;
      app.expense.currency = currency;
      app.expense.multiplier = multiplier;
      app.expense.description = description;

      app.storage.putExpense(app.expense);
   }

   app.expense = null;
   renderExpenseForm();
   renderExpenses();
}

function currentDateYYYYMMDD() {
   return new Date().toISOString().split('T')[0];
}

function renderExpenseForm() {
   const expense = app.expense;
   const expenseFormHtml = document.querySelector('#expense-form');

   expenseFormHtml.reset();
   expenseFormHtml.elements.createdAt.value = expense?.createdAt ?? currentDateYYYYMMDD();
   expenseFormHtml.elements.category.value = expense?.categoryId ?? '';
   expenseFormHtml.elements.amount.value = expense?.amount ?? '';
   expenseFormHtml.elements.description.value = expense?.description ?? '';
   expenseFormHtml.elements.currency.value = expense?.currency ?? app.budget.currency;
   expenseFormHtml.elements.multiplier.value = expense?.multiplier ?? 1;
}

function setCategoryOptions() {
   const expenseCategoryHtml = document.querySelector('#category');
   expenseCategoryHtml.replaceChildren();

   for (const category of app.budget.categories) {
      const categoryOptionHtml = document.createElement('option');
      categoryOptionHtml.value = category.id;
      categoryOptionHtml.text = category.name;

      expenseCategoryHtml.appendChild(categoryOptionHtml);
   }
   expenseCategoryHtml.selectedIndex = -1;
}

document
   .querySelectorAll('nav > button[data-page]')
   .forEach(buttonHtml => {
      buttonHtml.addEventListener('click', event => route(event.currentTarget));
   });

document
   .querySelector('#expense-form')
   .addEventListener("submit", event => addExpense(event));

document
   .querySelector('#expense-clear')
   .addEventListener("click", () => clearExpenseForm());

function main() {
   console.log('init...');
   console.log('preferences', app.storage.getPreferences());

   renderExpenseForm();
   setCategoryOptions();
   render();
}

// Start when DOM is ready
if (document.readyState === 'loading') {
   document.addEventListener('DOMContentLoaded', main);
} else {
   main();
}
