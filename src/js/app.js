import {LocalStorage} from './storage.js';

console.log('app loaded');

const app = {
   page: 'expenses',
   budgetId: null,
   year: null,
}

class Preferences {
   constructor(budgetId) {
      this.budgetId = budgetId;
   }
}

class Budget {
   constructor(id, name, currency) {
      this.id = id;
      this.name = name;
      this.currency = currency;
      this.categories = []
   }
}

class Category {
   constructor(id, name) {
      this.id = id;
      this.name = name;
   }
}

class Expense {
   constructor(createdAt, budgetId, categoryId, amount, currency, multiplier, description) {
      this.id = crypto.randomUUID();
      this.createdAt = createdAt;
      this.budgetId = budgetId;
      this.categoryId = categoryId;
      this.amount = amount;
      this.currency = currency;
      this.multiplier = multiplier;
      this.description = description;
   }

   get year() {
      return this.createdAt.getUTCFullYear().toString();
   }
}

function route(sourceHtml) {
   app.page = sourceHtml.dataset.page;
   render();
}

function render() {
   renderNav();
   renderMain();
}

function renderMain() {
   const mainHtml = document.querySelector('main');
   switch (app.page) {
      case 'expenses':
         renderExpenses(mainHtml);
         break;
      case 'budgets':
         renderBudgets(mainHtml);
         break;
   }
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

function renderExpenses(html) {
   html.innerHTML = `
<h1>Expenses</h1>
<ul>
   <li>elo 13$</li>
   <li>pomelo 3$</li>
</ul>
`;
}

function renderBudgets(html) {
   html.innerHTML = `
<h1>Budgets</h1>
<p>Total: 1345$</p>
`;
}

document
   .querySelectorAll('nav > button[data-page]')
   .forEach(buttonHtml => {
      buttonHtml.addEventListener('click', event => route(event.currentTarget));
   });

function main() {
   console.log('init...');
   const storage = new LocalStorage()
   console.log('storage', storage.getPreferences());

   render();
}

// Start when DOM is ready
if (document.readyState === 'loading') {
   document.addEventListener('DOMContentLoaded', main);
} else {
   main();
}
