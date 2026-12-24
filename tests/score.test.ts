import assert from "node:assert/strict";
import { test } from "node:test";
import { VILLAGES, villageById } from "../lib/data";
import { allSnapshots, CONFIDENCE_WEIGHT, snapshot, WEIGHTS } from "../lib/sim";

const now = new Date("2026-11-20T10:00:00Z").getTime();
const radhaganj = villageById("radhaganj")!;

test("score weights add up to 100%", () => {
  const total = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(total - 1) < 1e-9);
});

test("every village gets a score and trust value between 0 and 100", () => {
  const all = allSnapshots(now);
  assert.equal(all.length, VILLAGES.length);
  for (const s of all) {
    assert.ok(s.score >= 0 && s.score <= 100, s.village.id);
    assert.ok(s.trust >= 0 && s.trust <= 100, s.village.id);
  }
});

test("the simulation is repeatable, so the demo looks the same every time", () => {
  assert.deepEqual(snapshot(radhaganj, now), snapshot(radhaganj, now));
});

test("declaring 100% while sensors measure less is flagged", () => {
  const s = snapshot(radhaganj, now);
  assert.ok(s.mismatches.length > 0);
  for (const m of s.mismatches) assert.ok(m.claimed - m.measured > 15);
});

test("an honest declaration clears the flags and raises trust", () => {
  const before = snapshot(radhaganj, now);
  const { water, energy, sanitation } = before.indicators;
  const after = snapshot(radhaganj, now, { declarations: { radhaganj: { water, energy, sanitation } } });
  assert.equal(after.mismatches.length, 0);
  assert.ok(after.trust > before.trust);
});

test("a tampered ledger lowers trust and stops counting data as sensor-verified", () => {
  const ok = snapshot(radhaganj, now);
  const broken = snapshot(radhaganj, now, { brokenLedger: new Set(["radhaganj"]) });
  assert.ok(broken.trust < ok.trust);
  assert.equal(broken.confidence.water, "unverified");
});

test("figures without sensors are worth less than half of measured ones", () => {
  assert.ok(CONFIDENCE_WEIGHT.declared < CONFIDENCE_WEIGHT.sensor / 2);
  assert.equal(snapshot(villageById("nalbon")!, now).confidence.energy, "declared");
});
