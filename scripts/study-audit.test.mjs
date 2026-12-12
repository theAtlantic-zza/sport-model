import assert from "node:assert/strict";
import test from "node:test";
import { audit, evaluate } from "./study-audit.mjs";

test("missing negatives and missing predictions have distinct denominators", () => {
  const allMissed = evaluate([{label: 1}], () => 0);
  assert.equal(allMissed.sensitivity.value, 0);
  assert.equal(allMissed.falsePositiveRate, null);
  assert.equal(allMissed.precision, null);
  assert.throws(() => evaluate([{label: 1}], () => undefined), /binary/);
});

test("archived OOF scores beat the fold-specific height rule on only one extra film", () => {
  const { overall, byView, v3TrainingAdditions, trainingNegativeHeightRange } = audit();
  assert.deepEqual(trainingNegativeHeightRange[5], [743, 768]);
  assert.equal(overall.geometry.accuracy.count, 81);
  assert.equal(overall.dino.accuracy.count, 82);
  assert.equal(overall.dino.sensitivity.count, 66);
  assert.equal(overall.dino.falsePositiveRate.total, 16);
  assert.equal(overall.dino.falsePositiveRate.count, 0);
  assert.ok(Math.abs(overall.dino.falsePositiveRate.wilson95[1] - .19361) < .00001);
  assert.equal(overall.dinoOnlyCorrect, 3);
  assert.equal(overall.geometryOnlyCorrect, 2);
  assert.equal(byView["正位"].dino.fn, 1);
  assert.equal(byView["侧位"].dino.fn, 1);
  assert.equal(byView["正位+侧位"].dino.falsePositiveRate, null);
  assert.equal(byView["正位+斜位"].dino.falsePositiveRate, null);
  assert.deepEqual(v3TrainingAdditions, {count: 69, byFilename: {正位: 51, 侧位: 18}});
});
