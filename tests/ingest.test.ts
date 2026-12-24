import assert from "node:assert/strict";
import { test } from "node:test";
import { signatureFor } from "../lib/device";
import { ingest } from "../lib/ingest";

const deviceId = "esp32-test";
const sensorId = "radhaganj-handpump-1";
const ts = 1_700_000_000;

test("a correctly signed reading is accepted", () => {
  const res = ingest({ deviceId, sensorId, value: 12.5, ts, sig: signatureFor(deviceId, sensorId, 12.5, ts) });
  assert.equal(res.status, 200);
});

test("changing the value after signing is rejected", () => {
  const res = ingest({ deviceId, sensorId, value: 20, ts, sig: signatureFor(deviceId, sensorId, 12.5, ts) });
  assert.equal(res.status, 401);
});

test("a signature cannot be reused for another sensor", () => {
  const res = ingest({ deviceId, sensorId: "radhaganj-tank-1", value: 12.5, ts, sig: signatureFor(deviceId, sensorId, 12.5, ts) });
  assert.equal(res.status, 401);
});

test("missing, short or non-hex signatures are rejected", () => {
  for (const sig of [undefined, "", "abcd", "z".repeat(64)]) {
    assert.equal(ingest({ deviceId, sensorId, value: 1, ts, sig }).status, 401);
  }
});

test("unknown sensors and bad values are refused", () => {
  assert.equal(ingest({ deviceId, sensorId: "nope", value: 1, ts, sig: "" }).status, 404);
  assert.equal(ingest({ deviceId, sensorId, value: "abc", ts, sig: "" }).status, 400);
});
