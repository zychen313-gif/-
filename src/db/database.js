import * as SQLite from 'expo-sqlite';

let db;

export const initDB = async () => {
  db = await SQLite.openDatabaseAsync('expense_v4.db'); // 升级到 V4 确保结构纯净
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY NOT NULL, name TEXT NOT NULL, type TEXT NOT NULL, icon TEXT);
    CREATE TABLE IF NOT EXISTS accounts (id INTEGER PRIMARY KEY NOT NULL, name TEXT NOT NULL, type TEXT NOT NULL, balance REAL DEFAULT 0.0);
    CREATE TABLE IF NOT EXISTS transactions (id INTEGER PRIMARY KEY NOT NULL, amount REAL NOT NULL, type TEXT NOT NULL, category TEXT NOT NULL, accountId INTEGER DEFAULT 1, note TEXT, date INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS budgets (id INTEGER PRIMARY KEY NOT NULL, month TEXT NOT NULL, limit_amount REAL NOT NULL);
  `);
  
  const catCount = await db.getFirstAsync('SELECT COUNT(*) as count FROM categories');
  if (catCount.count === 0) {
    const defaultCats = [['餐饮', 'expense', 'Utensils'], ['购物', 'expense', 'ShoppingBag'], ['交通', 'expense', 'Car'], ['居家', 'expense', 'Home'], ['娱乐', 'expense', 'Smartphone'], ['工资', 'income', 'DollarSign'], ['奖金', 'income', 'Trophy']];
    for (const cat of defaultCats) await db.runAsync('INSERT INTO categories (name, type, icon) VALUES (?, ?, ?)', cat);
    await db.runAsync("INSERT INTO accounts (name, type, balance) VALUES ('现金', 'cash', 0), ('支付宝', 'alipay', 0), ('微信', 'wechat', 0)");
  }
};

// --- 分类 ---
export const getCategories = async (type) => await db.getAllAsync('SELECT * FROM categories WHERE type = ?', [type]);
export const addCategory = async (name, type, icon) => await db.runAsync('INSERT INTO categories (name, type, icon) VALUES (?, ?, ?)', [name, type, icon]);
export const deleteCategory = async (id) => await db.runAsync('DELETE FROM categories WHERE id = ?', [id]);

// --- 账户 ---
export const getAccounts = async () => await db.getAllAsync('SELECT * FROM accounts');
export const addAccount = async (name, type, initialBalance) => {
  await db.runAsync('INSERT INTO accounts (name, type, balance) VALUES (?, ?, ?)', [name, type, initialBalance]);
};

// --- 预算 ---
export const getBudget = async (month) => await db.getFirstAsync('SELECT * FROM budgets WHERE month = ?', [month]);
export const setBudget = async (month, limit) => {
  const existing = await getBudget(month);
  if (existing) await db.runAsync('UPDATE budgets SET limit_amount = ? WHERE month = ?', [limit, month]);
  else await db.runAsync('INSERT INTO budgets (month, limit_amount) VALUES (?, ?)', [month, limit]);
};

// --- 交易 ---
export const addTransaction = async (amount, type, category, note, date, accountId) => {
  await db.runAsync('INSERT INTO transactions (amount, type, category, note, date, accountId) VALUES (?, ?, ?, ?, ?, ?)', [amount, type, category, note, date, accountId]);
  const factor = type === 'expense' ? -1 : 1;
  await db.runAsync('UPDATE accounts SET balance = balance + ? WHERE id = ?', [amount * factor, accountId]);
};
export const getTransactions = async () => await db.getAllAsync('SELECT t.*, a.name as accountName FROM transactions t LEFT JOIN accounts a ON t.accountId = a.id ORDER BY date DESC');

// --- 统计 ---
export const getDailyStatsForMonth = async (month) => await db.getAllAsync("SELECT strftime('%d', date / 1000, 'unixepoch', 'localtime') as day, SUM(amount) as total FROM transactions WHERE type = 'expense' AND strftime('%Y-%m', date / 1000, 'unixepoch', 'localtime') = ? GROUP BY day ORDER BY day ASC", [month]);
export const getMonthlyStatsForYear = async (year) => await db.getAllAsync("SELECT strftime('%m', date / 1000, 'unixepoch', 'localtime') as month, type, SUM(amount) as total FROM transactions WHERE strftime('%Y', date / 1000, 'unixepoch', 'localtime') = ? GROUP BY month, type", [year]);
export const getCategoryStats = async () => await db.getAllAsync("SELECT category, SUM(amount) as total FROM transactions WHERE type = 'expense' GROUP BY category");
export const getMonthlyStats = async () => {
  const start = new Date(); start.setDate(1); start.setHours(0,0,0,0);
  return await db.getAllAsync('SELECT type, SUM(amount) as total FROM transactions WHERE date >= ? GROUP BY type', [start.getTime()]);
};
