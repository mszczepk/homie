export {LocalStorage};

const STORAGE_PREFIX = 'homie://';
const PREFERENCES_KEY = `${STORAGE_PREFIX}preferences`;
const BUDGETS_KEY = `${STORAGE_PREFIX}budgets`;
const EXPENSES_KEY = `${STORAGE_PREFIX}expenses`;

function getJsonFromLocalStorage(key, defaultJson) {
   const json = localStorage.getItem(key);
   if (json === null) {
      return defaultJson;
   }
   try {
      return JSON.parse(json);
   } catch {
      return defaultJson;
   }
}

function putJsonToLocalStorage(key, json) {
   localStorage.setItem(key, JSON.stringify(json));
}

class LocalStorage {

   getPreferences() {
      return getJsonFromLocalStorage(PREFERENCES_KEY, null);
   }

   putPreferences(preferences) {
      putJsonToLocalStorage(PREFERENCES_KEY, preferences);
   }

   getBudgets() {
      return getJsonFromLocalStorage(BUDGETS_KEY, {});
   }

   getBudget(id) {
      return this.getBudgets()[id] ?? null;
   }

   putBudget(budget) {
      const budgets = this.getBudgets()
      budgets[budget.id] = budget;
      putJsonToLocalStorage(BUDGETS_KEY, budgets);
   }

   getExpenses(budgetId, years) {
      return years.flatMap(year => {
         const key = `${EXPENSES_KEY}/${budgetId}/${year}`;
         console.log('getExpenses key: ', key)
         return getJsonFromLocalStorage(key, [])
      })
   }

   getExpense(budgetId, years, expenseId) {
      return this
            .getExpenses(budgetId, years)
            .find(expense => expense.id === expenseId)
         ?? null;
   }

   putExpense(expense) {
      const budgetId = expense.budgetId;
      const year = yearOf(expense);
      const expenses = this.getExpenses(budgetId, [year]);
      const index = expenses.findIndex(it => it.id === expense.id);
      if (index === -1) {
         expenses.push(expense);
      } else {
         expenses[index] = expense;
      }
      const key = `${EXPENSES_KEY}/${budgetId}/${year}`;
      console.log("putExpense: ", key, " -> ", expense);
      putJsonToLocalStorage(key, expenses);
   }
}

function yearOf(expense) {
   return new Date(expense.createdAt).getUTCFullYear().toString();
}
