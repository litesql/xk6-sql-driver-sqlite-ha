import sql from "k6/x/sql";
import driver from "k6/x/sql/driver/remote-ha";
import { check } from 'k6';

const db = sql.open(driver, "http://localhost:8080/ha.db", {
  maxOpenConns: 1,
  maxIdleConns: 1,
});

export function setup() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS roster
      (
        id TEXT PRIMARY KEY,
        given_name TEXT NOT NULL,
        family_name TEXT NOT NULL
      );
  `);
}

export function teardown() {
  db.exec("DROP TABLE IF EXISTS roster;");
  db.close();
}

const INSERT_SQL = "INSERT INTO roster (id, given_name, family_name) VALUES (?, ?, ?);";

export default function () {
  const res = db.exec(INSERT_SQL, crypto.randomUUID(), "Peter", "Pan");
  check(res, { "1 row affected": (r) => r.rowsAffected() === 1 });
}
