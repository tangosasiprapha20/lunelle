import test from "node:test";
import assert from "node:assert/strict";
import { hasRole, roleMatchesPortal } from "../src/roles.js";
import { passwordIsValid } from "../src/passwordPolicy.js";

test("each login portal accepts only its matching database role", () => {
  assert.equal(roleMatchesPortal("admin", "admin"), true);
  assert.equal(roleMatchesPortal("inspector", "inspector"), true);
  assert.equal(roleMatchesPortal("executive", "executive"), true);
  assert.equal(roleMatchesPortal("inspector", "admin"), false);
  assert.equal(roleMatchesPortal("admin", "executive"), false);
  assert.equal(roleMatchesPortal("viewer", "executive"), false);
});

test("role guards reject unauthenticated and cross-role access", () => {
  assert.equal(hasRole(null, ["admin"]), false);
  assert.equal(hasRole({ role: "inspector" }, ["admin"]), false);
  assert.equal(hasRole({ role: "executive" }, ["admin", "executive"]), true);
});

test("password policy requires length, mixed case, and a number", () => {
  assert.equal(passwordIsValid("CareCheck-Strong-2026"), true);
  assert.equal(passwordIsValid("short"), false);
  assert.equal(passwordIsValid("alllowercase12345"), false);
  assert.equal(passwordIsValid("TOO-LONG-".repeat(12) + "a1"), false);
});
