import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { appendRecord, GENESIS, sha256, verifyChain, type LedgerRecord } from "../lib/ledger";

function sampleChain(n = 5) {
  let chain: LedgerRecord[] = [];
  for (let i = 0; i < n; i++) {
    chain = appendRecord(chain, { ts: 1_700_000_000_000 + i * 4000, sensorId: "radhaganj-handpump-1", villageId: "radhaganj", value: 10 + i, source: "device" });
  }
  return chain;
}

test("the hand-written SHA-256 matches Node's for every padding boundary and for Bengali text", () => {
  const samples = ["", "abc", "গ্রামসত্য", ...[55, 56, 63, 64, 65, 119, 120, 1000].map((n) => "a".repeat(n))];
  for (const s of samples) assert.equal(sha256(s), createHash("sha256").update(s).digest("hex"));
});

test("each record points at the one before it", () => {
  const chain = sampleChain();
  assert.equal(chain[0].prevHash, GENESIS);
  for (let i = 1; i < chain.length; i++) assert.equal(chain[i].prevHash, chain[i - 1].hash);
  assert.deepEqual(verifyChain(chain), { ok: true, checked: 5 });
});

test("editing an old value is caught at that record", () => {
  const chain = sampleChain();
  chain[2] = { ...chain[2], value: 99 };
  const result = verifyChain(chain);
  assert.equal(result.ok, false);
  assert.equal(result.brokenAt, 2);
});

test("editing a value and recomputing its hash still breaks the next link", () => {
  const chain = sampleChain();
  const forged = appendRecord(chain.slice(0, 2), { ...chain[2], value: 99 })[2];
  const result = verifyChain([...chain.slice(0, 2), forged, ...chain.slice(3)]);
  assert.equal(result.ok, false);
  assert.equal(result.brokenAt, 3);
});

test("deleting a record breaks the chain", () => {
  const chain = sampleChain();
  assert.equal(verifyChain([...chain.slice(0, 2), ...chain.slice(3)]).ok, false);
});
