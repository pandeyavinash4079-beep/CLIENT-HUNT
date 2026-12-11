const fs = require('fs');
const path = require('path');
let initSqlJs;
try {
  initSqlJs = require('sql.js/dist/sql-wasm-inline.js');
} catch {
  initSqlJs = require('sql.js');
}
const config = require('../config/env');

let SQL = null;
let dbInstance = null;
let activeDbPath = null;
let initPromise = null;
let transactionDepth = 0;

function ensureDirectoryExists(filePath) {
  if (!filePath || filePath === ':memory:') return;
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function persistToDisk() {
  if (!dbInstance || !activeDbPath || activeDbPath === ':memory:' || transactionDepth > 0) {
    return;
  }
  ensureDirectoryExists(activeDbPath);
  const binary = dbInstance.export();
  const tempPath = `${activeDbPath}.tmp`;
  fs.writeFileSync(tempPath, Buffer.from(binary));
  fs.renameSync(tempPath, activeDbPath);
}

async function initDb(customDbPath = null) {
  const targetPath = customDbPath || config.dbPath;
  if (dbInstance && activeDbPath === targetPath) {
    return dbInstance;
  }
  if (initPromise && activeDbPath === targetPath) {
    return initPromise;
  }

  activeDbPath = targetPath;
  initPromise = (async () => {
    if (!SQL) {
      SQL = await initSqlJs();
    }

    if (targetPath !== ':memory:' && fs.existsSync(targetPath)) {
      const fileBuffer = fs.readFileSync(targetPath);
      dbInstance = new SQL.Database(fileBuffer);
    } else {
      dbInstance = new SQL.Database();
    }

    dbInstance.exec('PRAGMA foreign_keys = ON;');

    // Detect legacy schema without dynamic category/badge columns and reset cleanly
    const cols = [];
    const checkStmt = dbInstance.prepare('PRAGMA table_info(products)');
    try {
      while (checkStmt.step()) cols.push(checkStmt.getAsObject());
    } finally {
      checkStmt.free();
    }
    if (cols.length > 0 && !cols.some((c) => c.name === 'badge')) {
      dbInstance.exec(`
        DROP TABLE IF EXISTS order_items;
        DROP TABLE IF EXISTS orders;
        DROP TABLE IF EXISTS cart_items;
        DROP TABLE IF EXISTS cart_sessions;
        DROP TABLE IF EXISTS product_variants;
        DROP TABLE IF EXISTS products;
      `);
    }

    const schemaPath = path.resolve(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    dbInstance.exec(schemaSql);
    persistToDisk();
    return dbInstance;
  })();

  try {
    return await initPromise;
  } finally {
    initPromise = null;
  }
}

function getDb() {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call initDb() before querying.');
  }
  return dbInstance;
}

function normalizeParams(params) {
  if (params === undefined || params === null) return [];
  if (Array.isArray(params)) return params;
  return [params];
}

function queryAll(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  try {
    stmt.bind(normalizeParams(params));
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    return rows;
  } finally {
    stmt.free();
  }
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

function run(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  try {
    stmt.bind(normalizeParams(params));
    stmt.step();
  } finally {
    stmt.free();
  }
  const changes = db.getRowsModified();
  const lastRow = queryOne('SELECT last_insert_rowid() AS id');
  persistToDisk();
  return {
    changes,
    lastInsertRowid: lastRow ? Number(lastRow.id) : 0,
  };
}

function exec(sql) {
  const db = getDb();
  db.exec(sql);
  persistToDisk();
}

function transaction(fn) {
  const db = getDb();
  const isOuter = transactionDepth === 0;
  transactionDepth += 1;
  if (isOuter) {
    db.exec('BEGIN IMMEDIATE;');
  }
  try {
    const result = fn();
    if (isOuter) {
      db.exec('COMMIT;');
    }
    transactionDepth -= 1;
    if (isOuter) {
      persistToDisk();
    }
    return result;
  } catch (err) {
    if (isOuter) {
      try {
        db.exec('ROLLBACK;');
      } catch (_) {
        // Ignore rollback failure if SQLite already aborted transaction
      }
    }
    transactionDepth -= 1;
    throw err;
  }
}

function resetInstance() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
  activeDbPath = null;
  initPromise = null;
  transactionDepth = 0;
}

module.exports = {
  initDb,
  getDb,
  queryAll,
  queryOne,
  run,
  exec,
  transaction,
  persistToDisk,
  resetInstance,
};
