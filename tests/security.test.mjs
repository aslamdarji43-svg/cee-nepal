import assert from "node:assert/strict";
import test from "node:test";
import { checkRateLimit, isValidUuid } from "../src/lib/security/rate-limit.ts";

test("isValidUuid accepts valid UUIDs and rejects malformed strings", () => {
  assert.equal(isValidUuid("550e8400-e29b-41d4-a716-446655440000"), true);
  assert.equal(isValidUuid("550E8400-E29B-41D4-A716-446655440000"), true);
  assert.equal(isValidUuid("not-a-uuid"), false);
  assert.equal(isValidUuid("550e8400-e29b-41d4-a716-44665544000"), false);
  assert.equal(isValidUuid(""), false);
});

test("checkRateLimit enforces maxRequests within window and isolates keys", () => {
  const keyA = `test-rate-limit-a-${Date.now()}`;
  const keyB = `test-rate-limit-b-${Date.now()}`;

  const first = checkRateLimit(keyA, 2, 10_000);
  const second = checkRateLimit(keyA, 2, 10_000);
  const third = checkRateLimit(keyA, 2, 10_000);
  const otherKey = checkRateLimit(keyB, 2, 10_000);

  assert.equal(first.allowed, true);
  assert.equal(second.allowed, true);
  assert.equal(third.allowed, false);
  assert.ok(third.retryAfterSeconds >= 1);
  assert.equal(otherKey.allowed, true);
});
