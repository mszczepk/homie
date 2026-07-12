import { CSV_HEADERS } from './config.js';

export const csv = {
    parse(content) {
        const lines = content.trim().split('\n');
        if (lines.length < 1) return [];

        const headers = lines[0].split(',').map(h => h.trim());
        const expenses = [];

        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            const values = this.parseCSVLine(line);
            if (values.length < CSV_HEADERS.length) continue;

            const expense = {
                id: values[0],
                date: values[1],
                amount: parseFloat(values[2]),
                currency: values[3],
                multiplier: parseFloat(values[4]),
                category: values[5],
                description: values[6] || ''
            };

            expenses.push(expense);
        }

        return expenses;
    },

    stringify(expenses) {
        const lines = [CSV_HEADERS.join(',')];

        for (const expense of expenses) {
            const line = [
                expense.id,
                expense.date,
                expense.amount.toFixed(2),
                expense.currency,
                expense.multiplier.toFixed(2),
                this.escapeCSV(expense.category),
                this.escapeCSV(expense.description)
            ].join(',');
            lines.push(line);
        }

        return lines.join('\n') + '\n';
    },

    parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];

            if (char === '"') {
                if (inQuotes && line[i + 1] === '"') {
                    current += '"';
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (char === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }

        result.push(current.trim());
        return result;
    },

    escapeCSV(value) {
        if (!value) return '';
        value = String(value);
        if (value.includes(',') || value.includes('"') || value.includes('\n')) {
            return '"' + value.replace(/"/g, '""') + '"';
        }
        return value;
    }
};
