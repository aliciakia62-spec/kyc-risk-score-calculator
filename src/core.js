// A tiny, auditable rules engine for onboarding risk scores.
const MISSING = Symbol("missing");

function get(obj, path) {
  let cur = obj;
  for (const part of path.split(".")) {
    if (cur !== null && typeof cur === "object" && !Array.isArray(cur) && part in cur) cur = cur[part];
    else return MISSING;
  }
  return cur;
}

const isNum = (v) => typeof v === "number" && Number.isFinite(v);

function test(op, value, target) {
  if (op === "missing") return value === MISSING;
  if (value === MISSING) return false;
  switch (op) {
    case "exists": return true;
    case "eq": return JSON.stringify(value) === JSON.stringify(target);
    case "ne": return JSON.stringify(value) !== JSON.stringify(target);
    case "gt": return isNum(value) && isNum(target) && value > target;
    case "gte": return isNum(value) && isNum(target) && value >= target;
    case "lt": return isNum(value) && isNum(target) && value < target;
    case "lte": return isNum(value) && isNum(target) && value <= target;
    case "in": return Array.isArray(target) && target.some((t) => JSON.stringify(t) === JSON.stringify(value));
    case "not_in": return Array.isArray(target) && !target.some((t) => JSON.stringify(t) === JSON.stringify(value));
    case "contains": return (typeof value === "string" && typeof target === "string" && value.includes(target)) || (Array.isArray(value) && value.some((v) => JSON.stringify(v) === JSON.stringify(target)));
    default: return false;
  }
}

const DEFAULT_BANDS = [{ max: 29, level: "low" }, { max: 59, level: "medium" }, { level: "high" }];

export function scoreApplicant(applicant, rules, bands = null) {
  const triggered = [];
  let total = 0;
  for (const rule of rules) {
    if (test(rule.op, get(applicant, rule.field), rule.value)) {
      total += rule.points;
      triggered.push({ id: rule.id, points: rule.points, reason: rule.reason ?? "" });
    }
  }
  let level = "high";
  for (const band of bands || DEFAULT_BANDS) {
    if (!("max" in band) || total <= band.max) {
      level = band.level;
      break;
    }
  }
  return { score: total, level, triggered };
}
