const assert = require("node:assert/strict");
const { test } = require("node:test");
const { DEFAULT_STROKE_TOLERANCES, judgeStroke, validateStrokeTolerances } = require("../stroke-judgment.js");

const width = 109;
const makeSamples = (pointAt) => Array.from({ length: 50 }, (_, index) => pointAt(index / 49));
const line = makeSamples((distance) => ({ x: 20 + distance * 40, y: 20 }));
const makeReference = (points, totalLength) => ({ start: points[0], end: points.at(-1), points, totalLength });
const model = makeReference(line, 40);

function judge(points, changes = {}, reference = model) {
  return judgeStroke(reference, points, width, { ...DEFAULT_STROKE_TOLERANCES, ...changes });
}

test("matching coordinates pass all four checks and yield 50 samples", () => {
  const { measurements, results, resampledPoints } = judge(line);
  assert.deepEqual(results, { start: "pass", end: "pass", direction: "pass", length: "pass", overall: "pass" });
  assert.equal(measurements.startPercent, 0);
  assert.equal(measurements.endPercent, 0);
  assert(measurements.forwardError < 1e-10);
  assert(measurements.reverseError > measurements.forwardError);
  assert.equal(measurements.lengthRatio, 1);
  assert.equal(resampledPoints.length, 50);
});

test("a displaced start fails only the start check under the defaults", () => {
  const movedStart = [{ ...model.start, y: 30 }, ...line.slice(1)];
  const { measurements, results } = judge(movedStart);
  assert.equal(measurements.startDistance, 10);
  assert.equal(measurements.startPercent, 10 / 109 * 100);
  assert.deepEqual(results, { start: "fail", end: "pass", direction: "pass", length: "pass", overall: "fail" });
});

test("a displaced end fails only the end check under the defaults", () => {
  const movedEnd = [...line.slice(0, -1), { ...model.end, y: 30 }];
  const { measurements, results } = judge(movedEnd);
  assert.equal(measurements.endDistance, 10);
  assert.deepEqual(results, { start: "pass", end: "fail", direction: "pass", length: "pass", overall: "fail" });
});

test("a reversed stroke is recognized even when a curved model starts and ends together", () => {
  const curve = makeSamples((turn) => ({
    x: 50 + Math.cos(turn * 2 * Math.PI) * 18,
    y: 50 + Math.sin(turn * 2 * Math.PI) * 18
  }));
  const curvedModel = makeReference(curve, 36 * Math.PI);
  assert.equal(judge(curve, {}, curvedModel).results.direction, "pass");
  const { measurements, results } = judge(curve.toReversed(), {}, curvedModel);
  assert(measurements.reverseError < measurements.forwardError);
  assert(measurements.directionScore <= -0.05);
  assert.deepEqual(results, { start: "pass", end: "pass", direction: "fail", length: "pass", overall: "fail" });
});

test("a short stroke uses its polyline length and fails the length check", () => {
  const input = [{ x: 20, y: 20 }, { x: 25, y: 20 }];
  const { measurements, results } = judge(input);
  assert.equal(measurements.inputLength, 5);
  assert.equal(measurements.lengthRatio, 0.125);
  assert.equal(results.length, "fail");
});

test("a detour can exceed the length limit even with matching endpoints", () => {
  const input = [model.start, { x: 40, y: 80 }, model.end];
  const { measurements, results } = judge(input);
  assert.equal(results.start, "pass");
  assert.equal(results.end, "pass");
  assert(measurements.inputLength > 40 * 1.4);
  assert.equal(results.length, "fail");
});

test("a tap records zero length and keeps direction undecided", () => {
  const { measurements, results, resampledPoints } = judge([model.start]);
  assert.equal(measurements.inputLength, 0);
  assert.equal(measurements.directionScore, null);
  assert.equal(results.direction, "hold");
  assert.equal(results.length, "fail");
  assert.equal(results.overall, "fail");
  assert.deepEqual(resampledPoints, []);
});

test("duplicates and repeated microscopic movements do not inflate length", () => {
  const noise = Array.from({ length: 300 }, (_, index) => ({ x: 20 + 0.08 * (index % 2), y: 20 }));
  assert.equal(judge([model.start, ...noise]).measurements.inputLength, 0);
  assert.equal(judge([model.start, ...noise, model.end, model.end]).measurements.inputLength, 40);
});

test("sparse input is resampled at equal intervals of traveled distance", () => {
  const { resampledPoints } = judge([model.start, { x: 23, y: 20 }, model.end]);
  assert.equal(resampledPoints.length, 50);
  resampledPoints.forEach((point, index) => {
    assert(Math.abs(point.x - line[index].x) < 1e-10);
    assert.equal(point.y, 20);
  });
});

test("an undecided direction holds the overall result when the other checks pass", () => {
  const { results } = judge(line, { directionThreshold: 1 });
  assert.deepEqual(results, { start: "pass", end: "pass", direction: "hold", length: "pass", overall: "hold" });
});

test("exactly equal forward and reverse errors stay undecided even at zero tolerance", () => {
  const { measurements, results } = judge([{ x: 40, y: 0 }, { x: 40, y: 40 }], { directionThreshold: 0 });
  assert.equal(measurements.directionScore, 0);
  assert.equal(results.direction, "hold");
});

test("new tolerances rejudge the original points without changing the measurements", () => {
  const input = [{ ...model.start, y: 30 }, ...line.slice(1)];
  const before = judge(input);
  const after = judge(input, { startPercent: 10 });
  assert.equal(before.results.overall, "fail");
  assert.equal(after.results.overall, "pass");
  assert.deepEqual(before.measurements, after.measurements);
  assert.equal(before.tolerances.startPercent, 8);
  assert.equal(after.tolerances.startPercent, 10);
});

test("invalid numbers and a reversed length range are rejected", () => {
  assert.equal(validateStrokeTolerances(DEFAULT_STROKE_TOLERANCES), null);
  assert.deepEqual(validateStrokeTolerances({ ...DEFAULT_STROKE_TOLERANCES, endPercent: -1 }),
    { field: "endPercent", reason: "invalidNumber" });
  assert.deepEqual(validateStrokeTolerances({ ...DEFAULT_STROKE_TOLERANCES, directionThreshold: NaN }),
    { field: "directionThreshold", reason: "invalidNumber" });
  assert.deepEqual(validateStrokeTolerances({ ...DEFAULT_STROKE_TOLERANCES, minLengthPercent: 141 }),
    { field: "minLengthPercent", reason: "invalidRange" });
});

test("unusable input points and strokes with no model remain unjudged", () => {
  const empty = judge([null, { x: NaN, y: 20 }]);
  const extra = judgeStroke(null, line, width, DEFAULT_STROKE_TOLERANCES);
  for (const result of [empty, extra]) {
    assert.deepEqual(result.results, { start: "hold", end: "hold", direction: "hold", length: "hold", overall: "hold" });
  }
  assert.equal(extra.measurements.inputLength, 40);
  assert.equal(extra.measurements.referenceLength, null);
  assert.equal(extra.resampledPoints.length, 50);
});

test("uniform coordinate scaling with the viewBox leaves all classifications unchanged", () => {
  const magnify = ({ x, y }) => ({ x: x * 2.5, y: y * 2.5 });
  const input = [{ ...model.start, y: 30 }, ...line.slice(1)];
  const original = judge(input);
  const scaled = judgeStroke(makeReference(line.map(magnify), 100), input.map(magnify), width * 2.5, DEFAULT_STROKE_TOLERANCES);
  assert.deepEqual(original.results, scaled.results);
  for (const field of ["startPercent", "endPercent", "directionScore", "lengthRatio"]) {
    assert(Math.abs(original.measurements[field] - scaled.measurements[field]) < 1e-10);
  }
});
