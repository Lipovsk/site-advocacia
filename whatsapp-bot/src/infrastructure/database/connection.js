class DatabaseConnection {
  constructor(config) {
    this.config = config;
    this.pool = null;
  }

  open() {
    if (!this.pool) {
      const { Pool } = require("pg");

      this.pool = new Pool(this.config);
    }

    return this.pool;
  }

  async query(sql, params = []) {
    const pool = this.open();

    return pool.query(sql, params);
  }

  async close() {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }
}

module.exports = DatabaseConnection;
