/**
 * III Inventory - IndexedDB Database Storage Layer & Multi-Device Live Sync Engine
 */
const DB_NAME = 'III_Inventory_DB';
const DB_VERSION = 2;

class IIIDatabase {
  constructor() {
    this.db = null;
    this._initPromise = null;
    this._syncTimer = null;
    this._isSyncing = false;
    this.lastServerTimestamp = 0;
  }

  async init() {
    if (this.db) return this.db;
    if (this._initPromise) return this._initPromise;

    this._initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // Settings Store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }

        // Batches Store
        if (!db.objectStoreNames.contains('batches')) {
          const batchStore = db.createObjectStore('batches', { keyPath: 'id' });
          batchStore.createIndex('batchNumber', 'batchNumber', { unique: false });
          batchStore.createIndex('supplierName', 'supplierName', { unique: false });
          batchStore.createIndex('status', 'status', { unique: false });
          batchStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        // Stock Inventory Store
        if (!db.objectStoreNames.contains('stock')) {
          const stockStore = db.createObjectStore('stock', { keyPath: 'id' });
          stockStore.createIndex('name', 'name', { unique: false });
          stockStore.createIndex('brand', 'brand', { unique: false });
          stockStore.createIndex('category', 'category', { unique: false });
          stockStore.createIndex('batchId', 'batchId', { unique: false });
          stockStore.createIndex('quantity', 'quantity', { unique: false });
          stockStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        // Sales Store
        if (!db.objectStoreNames.contains('sales')) {
          const salesStore = db.createObjectStore('sales', { keyPath: 'id' });
          salesStore.createIndex('timestamp', 'timestamp', { unique: false });
          salesStore.createIndex('createdAt', 'createdAt', { unique: false });
          salesStore.createIndex('isDebt', 'isDebt', { unique: false });
          salesStore.createIndex('mode', 'mode', { unique: false });
          salesStore.createIndex('createdById', 'createdById', { unique: false });
        }

        // Expenses Store
        if (!db.objectStoreNames.contains('expenses')) {
          const expenseStore = db.createObjectStore('expenses', { keyPath: 'id' });
          expenseStore.createIndex('category', 'category', { unique: false });
          expenseStore.createIndex('purpose', 'purpose', { unique: false });
          expenseStore.createIndex('timestamp', 'timestamp', { unique: false });
          expenseStore.createIndex('date', 'date', { unique: false });
          expenseStore.createIndex('createdById', 'createdById', { unique: false });
        }

        // Audit Logs Store
        if (!db.objectStoreNames.contains('audit')) {
          const auditStore = db.createObjectStore('audit', { keyPath: 'id' });
          auditStore.createIndex('timestamp', 'timestamp', { unique: false });
          auditStore.createIndex('user', 'user', { unique: false });
        }

        // Offline Sync Queue Store
        if (!db.objectStoreNames.contains('sync_queue')) {
          const syncStore = db.createObjectStore('sync_queue', { keyPath: 'id' });
          syncStore.createIndex('timestamp', 'timestamp', { unique: false });
          syncStore.createIndex('status', 'status', { unique: false });
        }
      };

      request.onsuccess = async (event) => {
        this.db = event.target.result;
        resolve(this.db);
        
        // Start cross-device sync once DB is open
        setTimeout(() => {
          this.initCrossDeviceSync();
        }, 300);
      };

      request.onerror = (event) => {
        console.error('IndexedDB open error:', event.target.error);
        reject(event.target.error);
      };
    });

    return this._initPromise;
  }

  // Generic Transaction Helper
  async _tx(storeName, mode, callback) {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([storeName], mode);
      const store = transaction.objectStore(storeName);
      let request;
      try {
        request = callback(store);
      } catch (err) {
        return reject(err);
      }

      if (request) {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      }

      transaction.oncomplete = () => {
        if (!request) resolve();
      };
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async getAll(storeName) {
    return this._tx(storeName, 'readonly', (store) => store.getAll());
  }

  async get(storeName, key) {
    return this._tx(storeName, 'readonly', (store) => store.get(key));
  }

  async put(storeName, item) {
    return this._tx(storeName, 'readwrite', (store) => store.put(item));
  }

  async add(storeName, item) {
    return this._tx(storeName, 'readwrite', (store) => store.add(item));
  }

  async delete(storeName, key) {
    return this._tx(storeName, 'readwrite', (store) => store.delete(key));
  }

  async clear(storeName) {
    return this._tx(storeName, 'readwrite', (store) => store.clear());
  }

  // Current session staff helper
  getCurrentOperator() {
    const state = window.III_State;
    const name = state?.currentStaffName || (state?.userRole === 'admin' ? (state?.storeConfig?.ownerName || 'Master Admin') : 'Staff');
    const id = state?.activeStaffMember?.id || (state?.userRole === 'admin' ? 'admin_master' : 'staff_floor');
    const role = state?.userRole || 'staff';
    return { name, id, role };
  }

  // Settings
  async getSettings() {
    const item = await this.get('settings', 'app_config');
    return item ? item.value : null;
  }

  async saveSettings(config) {
    const res = await this.put('settings', { key: 'app_config', value: config, updatedAt: new Date().toISOString() });
    this.scheduleServerPush();
    return res;
  }

  // =========================================================================
  // BATCHES & CONSIGNMENTS
  // =========================================================================
  async getBatches() {
    const batches = await this.getAll('batches');
    return batches.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  async getBatch(id) {
    return this.get('batches', id);
  }

  async saveBatch(batch) {
    const operator = this.getCurrentOperator();
    if (!batch.id) {
      batch.id = 'batch_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      batch.createdAt = batch.createdAt || new Date().toISOString();
      batch.createdByStaffName = batch.createdByStaffName || operator.name;
      batch.createdById = batch.createdById || operator.id;
    }
    batch.updatedAt = new Date().toISOString();
    batch.expenses = batch.expenses || [];
    batch.status = batch.status || 'Active';
    await this.put('batches', batch);
    await this.queueOfflineSync('batch_save', batch);
    this.scheduleServerPush();
    return batch;
  }

  async deleteBatch(id) {
    await this.queueOfflineSync('batch_delete', { id });
    const res = await this.delete('batches', id);
    this.scheduleServerPush();
    return res;
  }

  // =========================================================================
  // STOCK ITEMS
  // =========================================================================
  async getStock() {
    const items = await this.getAll('stock');
    return items.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  async getStockItem(id) {
    return this.get('stock', id);
  }

  async saveStockItem(item) {
    const operator = this.getCurrentOperator();
    if (!item.id) {
      item.id = 'stk_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      item.createdAt = item.createdAt || new Date().toISOString();
      item.createdByStaffName = item.createdByStaffName || operator.name;
      item.createdById = item.createdById || operator.id;
    }
    item.updatedAt = new Date().toISOString();
    item.updatedByStaffName = operator.name;
    await this.put('stock', item);
    await this.queueOfflineSync('stock_save', item);
    this.scheduleServerPush();
    return item;
  }

  async deleteStockItem(id) {
    await this.queueOfflineSync('stock_delete', { id });
    const res = await this.delete('stock', id);
    this.scheduleServerPush();
    return res;
  }

  async adjustStockQuantity(id, quantityDelta) {
    const item = await this.getStockItem(id);
    if (!item) throw new Error('Item not found: ' + id);
    const newQty = Math.max(0, (Number(item.quantity) || 0) + Number(quantityDelta));
    item.quantity = newQty;
    item.updatedAt = new Date().toISOString();
    await this.put('stock', item);
    await this.queueOfflineSync('stock_adjust', { id, quantityDelta, newQty });
    this.scheduleServerPush();
    return item;
  }

  // =========================================================================
  // SALES TRANSACTIONS
  // =========================================================================
  async getSales() {
    const sales = await this.getAll('sales');
    return sales.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  async getSale(id) {
    return this.get('sales', id);
  }

  async saveSale(sale) {
    const operator = this.getCurrentOperator();
    if (!sale.id) {
      sale.id = 'sal_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      sale.createdAt = sale.createdAt || new Date().toISOString();
      sale.timestamp = sale.timestamp || Date.now();
      sale.receiptNo = sale.receiptNo || 'III-' + Math.floor(100000 + Math.random() * 900000);
      sale.createdByStaffName = sale.createdByStaffName || operator.name;
      sale.createdById = sale.createdById || operator.id;
      sale.role = sale.role || operator.role;
    }
    await this.put('sales', sale);
    await this.queueOfflineSync('sale_save', sale);
    this.scheduleServerPush();
    return sale;
  }

  // =========================================================================
  // EXPENSES
  // =========================================================================
  async getExpenses() {
    const expenses = await this.getAll('expenses');
    return expenses.sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));
  }

  async saveExpense(expense) {
    const operator = this.getCurrentOperator();
    if (!expense.id) {
      expense.id = 'exp_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      expense.createdAt = expense.createdAt || new Date().toISOString();
      expense.timestamp = expense.timestamp || Date.now();
      expense.createdByStaffName = expense.createdByStaffName || operator.name;
      expense.createdById = expense.createdById || operator.id;
      expense.role = expense.role || operator.role;
    }
    await this.put('expenses', expense);
    await this.queueOfflineSync('expense_save', expense);
    this.scheduleServerPush();
    return expense;
  }

  async deleteExpense(id) {
    await this.queueOfflineSync('expense_delete', { id });
    const res = await this.delete('expenses', id);
    this.scheduleServerPush();
    return res;
  }

  // =========================================================================
  // DEBT INSTALLMENTS & RECOVERY
  // =========================================================================
  async recordDebtPayment(saleId, paymentAmount, paymentMethod = 'Cash', note = '', staffName = '') {
    const sale = await this.getSale(saleId);
    if (!sale || !sale.isDebt) throw new Error('Debt record not found for sale: ' + saleId);
    
    const amount = Number(paymentAmount) || 0;
    if (amount <= 0) throw new Error('Payment amount must be greater than 0');

    const operator = this.getCurrentOperator();
    const recordedBy = staffName || operator.name || 'Admin';

    // Initialize payment history array
    if (!sale.debtDetails) sale.debtDetails = {};
    if (!sale.debtDetails.payments) sale.debtDetails.payments = [];

    const paymentRecord = {
      id: 'pay_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5),
      amount,
      paymentMethod: paymentMethod || 'Cash',
      note: note || '',
      date: new Date().toISOString().split('T')[0],
      recordedAt: new Date().toISOString(),
      collectedByStaffName: recordedBy,
      collectedById: operator.id || 'admin'
    };

    sale.debtDetails.payments.push(paymentRecord);

    // Recalculate totals from all payments
    const totalCollected = sale.debtDetails.payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const originalTotal = Number(sale.totalAmount || sale.total) || 0;

    sale.debtDetails.collectedAmount = totalCollected;
    sale.debtDetails.amountPaid = totalCollected; // keep legacy field in sync
    sale.debtDetails.remainingBalance = Math.max(0, originalTotal - totalCollected);

    // Clear debt status if fully paid
    if (sale.debtDetails.remainingBalance <= 0) {
      sale.debtDetails.status = 'settled';
      sale.debtDetails.fullyPaid = true;
      sale.debtDetails.paidAt = new Date().toISOString();
      sale.debtDetails.settledAt = new Date().toISOString();
      sale.isDebt = false; // Moves out of debt receivables
    } else {
      sale.debtDetails.status = 'partial';
      sale.debtDetails.fullyPaid = false;
    }

    sale.updatedAt = new Date().toISOString();
    await this.saveSale(sale);
    await this.queueOfflineSync('debt_payment', { saleId, payment: paymentRecord });
    this.scheduleServerPush();
    return sale;
  }

  // =========================================================================
  // AUDIT LOGS
  // =========================================================================
  async logAudit(action, details = {}, user = null) {
    const operator = this.getCurrentOperator();
    const log = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5),
      action,
      details,
      user: user || operator.name,
      role: operator.role,
      timestamp: Date.now(),
      createdAt: new Date().toISOString()
    };
    await this.add('audit', log);
    this.scheduleServerPush();
    return log;
  }

  // =========================================================================
  // OFFLINE SYNC QUEUE
  // =========================================================================
  async queueOfflineSync(action, payload) {
    try {
      const syncItem = {
        id: 'sync_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        action,
        payload,
        status: 'pending',
        timestamp: Date.now(),
        createdAt: new Date().toISOString()
      };
      await this.add('sync_queue', syncItem);
    } catch (e) {
      console.warn('Sync queue append warning:', e);
    }
  }

  async getSyncQueue() {
    try {
      return await this.getAll('sync_queue');
    } catch (e) {
      return [];
    }
  }

  async clearSyncQueue() {
    try {
      return await this.clear('sync_queue');
    } catch (e) {
      return null;
    }
  }

  // =========================================================================
  // CROSS-DEVICE MULTI-TERMINAL SYNCHRONIZATION ENGINE
  // =========================================================================
  async initCrossDeviceSync() {
    try {
      await this.pullFromServer();
    } catch (err) {
      console.warn('Initial server sync pull skipped (offline mode):', err.message);
    }

    // High-frequency periodic pull every 3 seconds for instant real-time collaboration across all devices
    if (!this._syncInterval) {
      this._syncInterval = setInterval(() => {
        this.pullFromServer().catch(() => {});
      }, 3000);
    }

    // Auto-sync when tab gains focus or comes back online
    window.addEventListener('online', () => {
      this.pushToServer();
      this.pullFromServer();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.pullFromServer().catch(() => {});
      }
    });
  }

  scheduleServerPush() {
    if (this._syncTimer) clearTimeout(this._syncTimer);
    this._syncTimer = setTimeout(() => {
      this.pushToServer().catch(e => console.warn('Background sync push warning:', e));
    }, 400);
  }

  async pushToServer() {
    if (this._isSyncing) return;
    try {
      const payload = await this.exportAll();
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const json = await res.json();
        if (json.serverTime) {
          this.lastServerTimestamp = json.serverTime;
        }
      }
    } catch (e) {
      // Offline fallback: will sync automatically when back online
    }
  }

  async pullFromServer() {
    if (this._isSyncing) return;
    try {
      const res = await fetch('/api/sync', { method: 'GET' });
      if (!res.ok) return;

      const json = await res.json();
      if (!json.success || !json.data || !json.data.data) {
        // If server has no data yet, push local data up to establish baseline
        const localStock = await this.getAll('stock');
        if (localStock && localStock.length > 0) {
          this.pushToServer();
        }
        return;
      }

      const serverTimestamp = json.data.serverTimestamp || json.serverTime || 0;

      // Check if server is newer or local is empty
      const localStock = await this.getAll('stock');
      const localBatches = await this.getAll('batches');
      const localSales = await this.getAll('sales');
      const isLocalEmpty = localStock.length === 0 && localBatches.length === 0 && localSales.length === 0;

      if (isLocalEmpty || (serverTimestamp > this.lastServerTimestamp && serverTimestamp > 0)) {
        this._isSyncing = true;
        await this.importAll(json.data);
        this.lastServerTimestamp = serverTimestamp;
        this._isSyncing = false;

        // Notify app components to re-render with the latest cross-device state
        if (window.III_State) {
          window.III_State.emit('refreshAll');
          window.III_State.emit('stockUpdated');
          window.III_State.emit('saleCompleted');
          window.III_State.emit('expensesUpdated');
        }
      }
    } catch (e) {
      this._isSyncing = false;
    }
  }

  // Calculate True Landed Cost for an item incorporating batch expenses
  calculateTrueLandedCost(item, batch = null) {
    if (!item) return 0;
    const baseBuyingPrice = Number(item.buyingPrice) || 0;
    
    if (batch && Array.isArray(batch.expenses) && batch.expenses.length > 0) {
      const totalBatchExpenses = batch.expenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);
      const totalUnits = Number(batch.totalUnits) || (Array.isArray(batch.garments) ? batch.garments.reduce((sum, g) => sum + (Number(g.quantity) || 1), 0) : 1);
      const overheadShare = totalUnits > 0 ? (totalBatchExpenses / totalUnits) : 0;
      return Math.round(baseBuyingPrice + overheadShare);
    }

    if (item.overheadPerUnit) {
      return Math.round(baseBuyingPrice + Number(item.overheadPerUnit));
    }

    return baseBuyingPrice;
  }

  // =========================================================================
  // EXPORT / IMPORT / RESET
  // =========================================================================
  async exportAll() {
    const settings = await this.getSettings();
    const batches = await this.getAll('batches');
    const stock = await this.getAll('stock');
    const sales = await this.getAll('sales');
    const expenses = await this.getAll('expenses');
    const audit = await this.getAll('audit');

    return {
      appName: 'III Inventory',
      exportedAt: new Date().toISOString(),
      version: 2,
      data: {
        settings,
        batches,
        stock,
        sales,
        expenses,
        audit
      }
    };
  }

  async importAll(importedData) {
    if (!importedData || !importedData.data) {
      throw new Error('Invalid backup file structure');
    }

    const { settings, batches, stock, sales, expenses, audit } = importedData.data;

    await this.clear('settings');
    await this.clear('batches');
    await this.clear('stock');
    await this.clear('sales');
    await this.clear('expenses');
    await this.clear('audit');

    if (settings) await this.saveSettings(settings);
    if (Array.isArray(batches)) {
      for (const batch of batches) await this.put('batches', batch);
    }
    if (Array.isArray(stock)) {
      for (const item of stock) await this.put('stock', item);
    }
    if (Array.isArray(sales)) {
      for (const sale of sales) await this.put('sales', sale);
    }
    if (Array.isArray(expenses)) {
      for (const exp of expenses) await this.put('expenses', exp);
    }
    if (Array.isArray(audit)) {
      for (const log of audit) await this.put('audit', log);
    }

    return true;
  }

  async resetToCleanStore(preserveCredentials = true) {
    let settings = null;
    if (preserveCredentials) {
      settings = await this.getSettings();
    }

    await this.clear('batches');
    await this.clear('stock');
    await this.clear('sales');
    await this.clear('expenses');
    await this.clear('audit');
    await this.clear('sync_queue');

    if (settings) {
      await this.saveSettings(settings);
    } else {
      await this.clear('settings');
    }

    await this.pushToServer();
    
    if (window.III_State) {
      window.III_State.emit('refreshAll');
      window.III_State.emit('stockUpdated');
    }
  }

  // =========================================================================
  // MULTI-SHOP MANAGEMENT
  // =========================================================================
  async getShops() {
    try {
      const stored = localStorage.getItem('iii_shops_registry');
      if (stored) return JSON.parse(stored);
    } catch (e) {}

    const defaultShops = [
      { id: 'shop_kigali_cbd', name: 'Main Flagship Boutique (Kigali CBD)', code: 'CBD-01', address: 'KN 4 Ave, Kigali Heights / CBD', managerName: 'Arlette Mugabo', managerPhone: '+250 788 123 456', capacity: 1500, status: 'active', currency: 'RWF' },
      { id: 'shop_utc_mall', name: 'Downtown Luxury Outlet (UTC Mall)', code: 'UTC-02', address: 'KN 2 St, UTC Commercial Complex', managerName: 'Jean-Luc Habimana', managerPhone: '+250 788 234 567', capacity: 800, status: 'active', currency: 'RWF' },
      { id: 'shop_kimironko', name: 'Kimironko Annex (Market District)', code: 'KMR-03', address: 'KG 11 Ave, Near Kimironko Market', managerName: 'Sifa Uwamahoro', managerPhone: '+250 788 345 678', capacity: 1200, status: 'active', currency: 'RWF' },
      { id: 'shop_remera', name: 'Remera Flagship Atelier', code: 'REM-04', address: 'KG 17 Ave, Kisimenti / Remera', managerName: 'Claude Nshimiyimana', managerPhone: '+250 788 456 789', capacity: 600, status: 'maintenance', currency: 'RWF' }
    ];

    try {
      localStorage.setItem('iii_shops_registry', JSON.stringify(defaultShops));
    } catch (e) {}

    return defaultShops;
  }

  async saveShop(shop) {
    const shops = await this.getShops();
    const idx = shops.findIndex(s => s.id === shop.id);
    if (idx >= 0) {
      shops[idx] = { ...shops[idx], ...shop, updatedAt: new Date().toISOString() };
    } else {
      shop.id = shop.id || 'shop_' + Date.now();
      shop.createdAt = new Date().toISOString();
      shops.push(shop);
    }
    localStorage.setItem('iii_shops_registry', JSON.stringify(shops));
    if (window.III_State) window.III_State.emit('shopsUpdated', shops);
    return shop;
  }

  async deleteShop(shopId) {
    const shops = await this.getShops();
    const filtered = shops.filter(s => s.id !== shopId);
    localStorage.setItem('iii_shops_registry', JSON.stringify(filtered));
    if (window.III_State) window.III_State.emit('shopsUpdated', filtered);
    return true;
  }

  // =========================================================================
  // CHECKPOINT SNAPSHOTS & DISASTER ROLLBACK
  // =========================================================================
  async saveCheckpoint(name = 'Manual Snapshot', reason = 'User triggered checkpoint') {
    const settings = await this.getSettings();
    const batches = await this.getAll('batches');
    const stock = await this.getAll('stock');
    const sales = await this.getAll('sales');
    const expenses = await this.getAll('expenses');
    const audit = await this.getAll('audit');

    const checkpoint = {
      id: 'chk_' + Date.now(),
      name,
      reason,
      timestamp: Date.now(),
      dateFormatted: new Date().toLocaleString(),
      counts: {
        stock: stock.length,
        sales: sales.length,
        batches: batches.length,
        expenses: expenses.length,
        audit: audit.length
      },
      data: {
        settings,
        batches,
        stock,
        sales,
        expenses,
        audit
      }
    };

    let checkpoints = [];
    try {
      checkpoints = JSON.parse(localStorage.getItem('iii_system_checkpoints') || '[]');
    } catch (e) {}

    checkpoints.unshift(checkpoint);
    if (checkpoints.length > 15) checkpoints = checkpoints.slice(0, 15);

    try {
      localStorage.setItem('iii_system_checkpoints', JSON.stringify(checkpoints));
    } catch (e) {
      console.warn('LocalStorage quota reached for checkpoints, trimming older entries');
      checkpoints = checkpoints.slice(0, 5);
      localStorage.setItem('iii_system_checkpoints', JSON.stringify(checkpoints));
    }

    return checkpoint;
  }

  async getAllCheckpoints() {
    try {
      const stored = localStorage.getItem('iii_system_checkpoints');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [];
  }

  async restoreCheckpoint(checkpointId) {
    const checkpoints = await this.getAllCheckpoints();
    const target = checkpoints.find(c => c.id === checkpointId);
    if (!target || !target.data) throw new Error('Checkpoint not found: ' + checkpointId);

    // Take an emergency auto-snapshot before restoring
    await this.saveCheckpoint('Pre-Restore Auto Snapshot', 'Created automatically prior to rolling back to checkpoint: ' + target.name);

    await this.importAll({ data: target.data });
    if (target.data.settings && window.III_State) {
      window.III_State.storeConfig = target.data.settings;
    }

    if (window.III_State) {
      window.III_State.emit('refreshAll');
      window.III_State.emit('stockUpdated');
      window.III_State.emit('saleCompleted');
      window.III_State.emit('expensesUpdated');
    }

    return target;
  }

  async deleteCheckpoint(checkpointId) {
    let checkpoints = await this.getAllCheckpoints();
    checkpoints = checkpoints.filter(c => c.id !== checkpointId);
    localStorage.setItem('iii_system_checkpoints', JSON.stringify(checkpoints));
    return true;
  }

  // =========================================================================
  // PIN AUDIT LOGGING
  // =========================================================================
  async logPinAudit(operatorName, role, action, shopId = 'Global', status = 'GRANTED', details = '') {
    const entry = {
      id: 'pin_audit_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      timestamp: Date.now(),
      dateFormatted: new Date().toLocaleString(),
      operatorName: operatorName || 'Unknown Operator',
      role: role || 'Staff',
      action: action || 'PIN Verification',
      shopId: shopId || 'Main Boutique',
      status: status || 'GRANTED',
      details: details || '',
      ipContext: 'Local PWA Client'
    };

    let pinAudits = [];
    try {
      pinAudits = JSON.parse(localStorage.getItem('iii_pin_audit_logs') || '[]');
    } catch (e) {}

    pinAudits.unshift(entry);
    if (pinAudits.length > 250) pinAudits = pinAudits.slice(0, 250);

    try {
      localStorage.setItem('iii_pin_audit_logs', JSON.stringify(pinAudits));
    } catch (e) {}

    // Also persist into IndexedDB audit store
    try {
      await this.put('audit', {
        id: entry.id,
        timestamp: entry.timestamp,
        user: entry.operatorName,
        action: `[PIN ${status}] ${action}: ${details}`,
        details: entry
      });
    } catch (e) {}

    return entry;
  }

  async getPinAudits(limit = 100) {
    try {
      const stored = localStorage.getItem('iii_pin_audit_logs');
      if (stored) {
        const parsed = JSON.parse(stored);
        return parsed.slice(0, limit);
      }
    } catch (e) {}
    return [];
  }

  async resetAll() {
    await this.clear('settings');
    await this.clear('batches');
    await this.clear('stock');
    await this.clear('sales');
    await this.clear('expenses');
    await this.clear('audit');
    await this.clear('sync_queue');
    this.scheduleServerPush();
  }
}

const db = new IIIDatabase();
window.III_DB = db;
