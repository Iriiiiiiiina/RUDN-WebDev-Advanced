import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import jwt from "jsonwebtoken";

// Тесты пересоздают таблицы, поэтому требуют отдельную базу с суффиксом _test.
const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl || testUrl === process.env.DATABASE_URL || !new URL(testUrl).pathname.endsWith("_test")) {
  throw new Error("Укажите отдельную TEST_DATABASE_URL с именем базы, оканчивающимся на _test");
}
process.env.DATABASE_URL = testUrl;
const { app } = await import("../index.ts");
const { pool } = await import("../db/pool.ts");
const usersRepository = await import("../repositories/users.repository.ts");
const cardsRepository = await import("../repositories/cards.repository.ts");

test("Карточки, фильтр, регистрация и права доступа", async (t) => {
  await pool.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
  await pool.query(await readFile(new URL("../db/seed.sql", import.meta.url), "utf8"));
  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const base = `http://127.0.0.1:${address.port}`;
  async function request(path: string, method = "GET", body?: unknown, cookie?: string) {
    const response = await fetch(base + path, {
      method,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(cookie ? { Cookie: cookie } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await response.text();
    return { status: response.status, body: text ? JSON.parse(text) : null, headers: response.headers };
  }
  async function login(email: string) {
    const result = await request("/auth/login", "POST", { email, password: "qwerty123" });
    assert.equal(result.status, 200);
    const cookie = result.headers.get("set-cookie");
    assert.ok(cookie);
    return cookie.split(";")[0];
  }
  try {
    await t.test("чтение открыто, а все изменения требуют входа", async () => {
      const all = await request("/cards");
      assert.equal(all.status, 200);
      assert.equal(all.body.length, 3);
      for (const [method, path, body] of [
        ["POST", "/cards", { title: "Без входа" }],
        ["DELETE", "/cards/1", undefined],
        ["PATCH", "/cards/1", { isDone: true }],
        ["DELETE", "/cards/abc", undefined],
      ] as const) assert.equal((await request(path, method, body)).status, 401);
    });
    await t.test("фильтр SQL и негодные параметры", async () => {
      const filtered = await request("/cards?hideDone=true");
      assert.equal(filtered.status, 200);
      assert.equal(filtered.body.length, 2);
      assert.ok(filtered.body.every((card: { isDone: boolean }) => !card.isDone));
      assert.equal((await request("/cards?hideDone=false")).body.length, 3);
      for (const query of ["hideDone=oops", "hideDone=", "hideDone=true&hideDone=false", "hideDone[0]=true"]) {
        assert.equal((await request("/cards?" + query)).status, 400);
      }
    });
    await t.test("регистрация: соль, конфликт, валидация, защита роли и хеша", async () => {
      for (const email of ["ivan@example.com", "petr@example.com"]) {
        const result = await request("/auth/register", "POST", { email, password: "test1234", role: "moderator" });
        assert.equal(result.status, 201);
        assert.equal(result.body.role, "user");
        assert.ok(!("passwordHash" in result.body) && !("password_hash" in result.body));
      }
      assert.equal((await request("/auth/register", "POST", { email: "IVAN@example.com", password: "test1234" })).status, 409);
      for (const body of [{ email: "bad", password: "test1234" }, { email: "short@example.com", password: "123" }, {}]) {
        assert.equal((await request("/auth/register", "POST", body)).status, 400);
      }
      const users = await Promise.all(["ivan@example.com", "petr@example.com"].map(usersRepository.findByEmailWithHash));
      assert.ok(users[0] && users[1]);
      assert.notEqual(users[0].passwordHash, users[1].passwordHash);
      assert.ok(users.every((user) => user && /^\$2b\$10\$/.test(user.passwordHash) && user.passwordHash.length === 60));
    });
    await t.test("вход, cookie, содержимое JWT и выход", async () => {
      const bad = await request("/auth/login", "POST", { email: "anna@example.com", password: "wrong" });
      const missing = await request("/auth/login", "POST", { email: "missing@example.com", password: "wrong" });
      assert.equal(bad.status, 401);
      assert.equal(missing.status, 401);
      assert.deepEqual(bad.body, missing.body);
      const result = await request("/auth/login", "POST", { email: "anna@example.com", password: "qwerty123" });
      assert.equal(result.status, 200);
      const cookie = result.headers.get("set-cookie")!;
      assert.ok(cookie.includes("HttpOnly") && cookie.includes("SameSite=Lax") && cookie.includes("Max-Age=7200"));
      const payload = jwt.decode(cookie.split(";")[0].slice("token=".length));
      assert.ok(payload && typeof payload !== "string");
      assert.equal(payload.sub, "1");
      assert.equal(payload.role, "user");
      assert.equal(payload.exp! - payload.iat!, 7200);
      assert.deepEqual(Object.keys(payload).sort(), ["exp", "iat", "role", "sub"]);
      const logout = await request("/auth/logout", "POST");
      assert.equal(logout.status, 204);
      assert.ok(logout.headers.get("set-cookie")?.includes("Expires=Thu, 01 Jan 1970"));
    });
    await t.test("недействительный и просроченный JWT", async () => {
      const secret = process.env.JWT_SECRET!;
      for (const token of [
        "invalid",
        jwt.sign({ sub: "1", role: "user" }, "wrong-secret"),
        jwt.sign({ sub: "1", role: "user" }, secret, { expiresIn: -1 }),
        jwt.sign({ sub: "abc", role: "user" }, secret),
        jwt.sign({ sub: "1", role: "admin" }, secret),
      ]) assert.equal((await request("/cards", "POST", { title: "Нет доступа" }, "token=" + token)).status, 401);
    });
    const anna = await login("anna@example.com");
    const boris = await login("boris@example.com");
    await t.test("автор из токена, владелец, чужая карточка и модератор", async () => {
      const made = await request("/cards", "POST", { title: "  Проверка автора  ", ownerId: 2 }, anna);
      assert.equal(made.status, 201);
      assert.equal(made.body.title, "Проверка автора");
      const card = await cardsRepository.findById(Number(made.body.id));
      assert.equal(card?.ownerId, 1);
      assert.equal((await request("/cards/3", "DELETE", undefined, anna)).status, 403);
      assert.ok(await cardsRepository.findById(3));
      assert.equal((await request("/cards/3", "DELETE", undefined, boris)).status, 204);
      assert.equal((await request("/cards/1", "DELETE", undefined, boris)).status, 204);
      assert.equal((await request("/cards/" + made.body.id, "DELETE", undefined, anna)).status, 204);
      assert.equal((await request("/cards/" + made.body.id, "DELETE", undefined, anna)).status, 404);
      for (const id of ["abc", "0", "-1", "1e2", "1.5", "2147483648"]) {
        assert.equal((await request("/cards/" + id, "DELETE", undefined, anna)).status, 400);
      }
    });
    await t.test("отметка выполнения, пустой фильтр и валидация", async () => {
      for (const title of ["", "   ", null, 2]) assert.equal((await request("/cards", "POST", { title }, anna)).status, 400);
      for (const isDone of [true, false]) {
        const result = await request("/cards/2", "PATCH", { isDone }, anna);
        assert.equal(result.status, 200);
        assert.equal(result.body.isDone, isDone);
        assert.equal((await request("/cards")).body[0].isDone, isDone);
      }
      for (const isDone of ["true", null, 1]) assert.equal((await request("/cards/2", "PATCH", { isDone }, anna)).status, 400);
      assert.equal((await request("/cards/999", "PATCH", { isDone: true }, anna)).status, 404);
      await request("/cards/2", "PATCH", { isDone: true }, anna);
      const empty = await request("/cards?hideDone=true");
      assert.equal(empty.status, 200);
      assert.deepEqual(empty.body, []);
    });
    await t.test("404 и неожиданная ошибка возвращают JSON, сервер продолжает работу", async () => {
      assert.equal((await request("/unknown")).status, 404);
      const originalQuery = pool.query;
      try {
        pool.query = (() => Promise.reject(new Error("test database failure"))) as typeof pool.query;
        const failure = await request("/cards");
        assert.equal(failure.status, 500);
        assert.deepEqual(failure.body, { error: "Внутренняя ошибка сервера" });
      } finally { pool.query = originalQuery; }
      assert.equal((await request("/cards")).status, 200);
    });
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await pool.end();
  }
});
