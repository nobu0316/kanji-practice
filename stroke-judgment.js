const DEFAULT_STROKE_TOLERANCES = Object.freeze({
  startPercent: 8,
  endPercent: 8,
  directionThreshold: 0.05,
  minLengthPercent: 65,
  maxLengthPercent: 140
});

function validateStrokeTolerances(tolerances) {
  for (const field of Object.keys(DEFAULT_STROKE_TOLERANCES)) {
    if (!Number.isFinite(tolerances[field]) || tolerances[field] < 0) {
      return { field, reason: "invalidNumber" };
    }
  }
  if (tolerances.minLengthPercent > tolerances.maxLengthPercent) {
    return { field: "minLengthPercent", reason: "invalidRange" };
  }
  return null;
}

function strokePointDistance(first, second) {
  return Math.hypot(first.x - second.x, first.y - second.y);
}

function measureStrokePolyline(points, minimumPointSpacing) {
  if (!points.length) return { points: [], distances: [], length: null };

  const retained = [points[0]];
  const distances = [0];
  let length = 0;
  for (let index = 1; index < points.length; index++) {
    const point = points[index];
    const gap = strokePointDistance(retained[retained.length - 1], point);
    const isEndOfLine = index === points.length - 1 && retained.length > 1;
    // 最後に採用した点からの距離を使い、小さな揺れを足し続けない。
    if (gap === 0 || (gap < minimumPointSpacing && !isEndOfLine)) continue;
    length += gap;
    retained.push(point);
    distances.push(length);
  }
  return { points: retained, distances, length };
}

function resampleStrokePolyline({ points, distances, length }, sampleCount) {
  if (!(length > 0) || sampleCount < 2) return [];

  let end = 1;
  const samples = [points[0]];
  for (let index = 1; index < sampleCount - 1; index++) {
    const target = length * index / (sampleCount - 1);
    while (distances[end] < target) end++;
    const start = end - 1;
    const fraction = (target - distances[start]) / (distances[end] - distances[start]);
    samples.push({
      x: points[start].x + (points[end].x - points[start].x) * fraction,
      y: points[start].y + (points[end].y - points[start].y) * fraction
    });
  }
  samples.push(points[points.length - 1]);
  return samples;
}

function measureStrokeDirection(reference, samples, inputLength, minimumDirectionLength) {
  if (!reference || !samples.length || inputLength < minimumDirectionLength) {
    return { forwardError: null, reverseError: null, directionScore: null };
  }
  let forwardSum = 0;
  let reverseSum = 0;
  samples.forEach((point, index) => {
    forwardSum += strokePointDistance(point, reference.points[index]);
    reverseSum += strokePointDistance(point, reference.points[samples.length - 1 - index]);
  });
  const forwardError = forwardSum / samples.length;
  const reverseError = reverseSum / samples.length;
  return {
    forwardError,
    reverseError,
    directionScore: (reverseError - forwardError) / reference.totalLength
  };
}

function judgeStroke(reference, inputPoints, viewBoxWidth, tolerances) {
  const points = inputPoints.filter((point) => Number.isFinite(point?.x) && Number.isFinite(point?.y));
  const minimumPointSpacing = viewBoxWidth * 0.002;
  const minimumDirectionLength = viewBoxWidth * 0.01;
  const polyline = measureStrokePolyline(points, minimumPointSpacing);
  const resampledPoints = resampleStrokePolyline(polyline, reference?.points.length ?? 50);
  const startDistance = reference && points.length ? strokePointDistance(reference.start, points[0]) : null;
  const endDistance = reference && points.length ? strokePointDistance(reference.end, points[points.length - 1]) : null;
  const startPercent = startDistance === null ? null : startDistance / viewBoxWidth * 100;
  const endPercent = endDistance === null ? null : endDistance / viewBoxWidth * 100;
  const referenceLength = reference?.totalLength ?? null;
  const inputLength = polyline.length;
  const lengthRatio = reference && inputLength !== null ? inputLength / referenceLength : null;
  const direction = measureStrokeDirection(reference, resampledPoints, inputLength, minimumDirectionLength);

  const start = startPercent === null ? "hold" : startPercent <= tolerances.startPercent ? "pass" : "fail";
  const end = endPercent === null ? "hold" : endPercent <= tolerances.endPercent ? "pass" : "fail";
  const score = direction.directionScore;
  let directionResult = "hold";
  if (score > 0 && score >= tolerances.directionThreshold) directionResult = "pass";
  if (score < 0 && score <= -tolerances.directionThreshold) directionResult = "fail";
  const lengthPercent = lengthRatio === null ? null : lengthRatio * 100;
  const length = lengthPercent === null ? "hold" :
    lengthPercent >= tolerances.minLengthPercent && lengthPercent <= tolerances.maxLengthPercent ? "pass" : "fail";
  const checks = [start, end, directionResult, length];
  const overall = checks.includes("fail") ? "fail" : checks.includes("hold") ? "hold" : "pass";

  return {
    measurements: {
      startDistance, startPercent, endDistance, endPercent, ...direction,
      referenceLength, inputLength, lengthRatio, minimumPointSpacing, minimumDirectionLength
    },
    results: { start, end, direction: directionResult, length, overall },
    tolerances: { ...tolerances },
    resampledPoints
  };
}

if (typeof module !== "undefined") {
  module.exports = { DEFAULT_STROKE_TOLERANCES, validateStrokeTolerances, judgeStroke };
}
