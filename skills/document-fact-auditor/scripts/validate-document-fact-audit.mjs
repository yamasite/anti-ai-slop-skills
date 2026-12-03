#!/usr/bin/env node

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const SOURCE_ID = /^SRC-\d{8}-\d{3}$/;
const CLAIM_ID = /^CLM-\d{8}-\d{3}$/;
const SHA256 = /^[a-f0-9]{64}$/;
const SOURCE_KINDS = new Set([
  "user_input", "chat", "meeting", "code", "git", "operation",
  "document", "api", "external",
]);
const AUTHORITIES = new Set([
  "authoritative", "supporting", "context_only", "unknown", "conflicting",
]);
const CLAIM_TYPES = new Set([
  "fact", "attribution", "observation", "derived", "recommendation", "hypothesis",
]);
const CRITICALITIES = new Set(["critical", "major", "minor"]);
const VERDICTS = [
  "directly_supported", "scoped_support", "disclosed_inference",
  "unsupported_inference", "contradicted", "unverifiable",
];
const RELATIONSHIPS = new Set(["direct", "scope", "premise", "contradiction"]);
const GATE_STATUSES = new Set(["passed", "failed", "blocked"]);

function usage() {
  console.error(
    "用法：node validate-document-fact-audit.mjs --audit 审计文件 " +
    "[--document 文档文件] [--require-pass]",
  );
}

function parseArgs(argv) {
  const result = { requirePass: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--require-pass") {
      result.requirePass = true;
    } else if (arg === "--audit" || arg === "--document") {
      const value = argv[i + 1];
      if (!value || value.startsWith("--")) {
        throw new Error(`${arg} 需要一个文件路径`);
      }
      result[arg.slice(2)] = value;
      i += 1;
    } else {
      throw new Error(`未知参数：${arg}`);
    }
  }
  if (!result.audit) throw new Error("必须提供 --audit");
  return result;
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function nonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function stringArray(value) {
  return Array.isArray(value) && value.every(nonEmpty);
}

function loadJson(path) {
  const text = readFileSync(path, "utf8");
  const value = JSON.parse(text);
  if (!isObject(value)) throw new Error("审计文件根节点必须是 JSON 对象");
  return value;
}

function expectedGate(counts) {
  if ((counts.unsupported_inference ?? 0) > 0 || (counts.contradicted ?? 0) > 0) {
    return "failed";
  }
  if ((counts.unverifiable ?? 0) > 0) return "blocked";
  return "passed";
}

function validate(audit, documentPath) {
  const errors = [];
  const add = (path, message) => errors.push({ path, message });

  if (audit.schema_version !== "document-evidence-audit/v1") {
    add("schema_version", "必须等于 document-evidence-audit/v1");
  }
  if (!nonEmpty(audit.document)) add("document", "必须是非空字符串");
  if (!SHA256.test(audit.document_sha256 ?? "")) {
    add("document_sha256", "必须是小写 SHA-256");
  }
  if (!nonEmpty(audit.generated_at) || Number.isNaN(Date.parse(audit.generated_at))) {
    add("generated_at", "必须是有效时间戳");
  }
  if (!isObject(audit.authorization)) {
    add("authorization", "必须是对象");
  } else {
    if (!Array.isArray(audit.authorization.scope)) {
      add("authorization.scope", "必须是数组");
    }
    if (!nonEmpty(audit.authorization.identity)) {
      add("authorization.identity", "必须是非空字符串，未知时明确填写“未知”");
    }
    if (!Array.isArray(audit.authorization.limits)) {
      add("authorization.limits", "必须是数组");
    }
    if (!Array.isArray(audit.authorization.coverage_notes)) {
      add("authorization.coverage_notes", "必须是数组");
    }
  }

  if (documentPath && SHA256.test(audit.document_sha256 ?? "")) {
    const actual = createHash("sha256")
      .update(readFileSync(documentPath))
      .digest("hex");
    if (actual !== audit.document_sha256) {
      add("document_sha256", `与文档 ${documentPath} 不匹配`);
    }
  }

  const sources = Array.isArray(audit.sources) ? audit.sources : [];
  if (!Array.isArray(audit.sources)) add("sources", "必须是数组");
  const sourceById = new Map();
  sources.forEach((source, index) => {
    const path = `sources[${index}]`;
    if (!isObject(source)) {
      add(path, "必须是对象");
      return;
    }
    if (!SOURCE_ID.test(source.source_id ?? "")) {
      add(`${path}.source_id`, "必须符合 SRC-YYYYMMDD-NNN 格式");
    } else if (sourceById.has(source.source_id)) {
      add(`${path}.source_id`, "必须唯一");
    } else {
      sourceById.set(source.source_id, source);
    }
    if (!SOURCE_KINDS.has(source.kind)) add(`${path}.kind`, "取值无效");
    if (!AUTHORITIES.has(source.authority)) add(`${path}.authority`, "取值无效");
    for (const field of ["authority_basis", "locator", "version", "observed_at", "excerpt"]) {
      if (!nonEmpty(source[field])) add(`${path}.${field}`, "不能为空");
    }
    if (!stringArray(source.supports) || source.supports.length === 0) {
      add(`${path}.supports`, "必须至少包含一条直接支持的陈述");
    }
    if (!Array.isArray(source.limitations)) {
      add(`${path}.limitations`, "必须是数组");
    }
  });

  const claims = Array.isArray(audit.claims) ? audit.claims : [];
  if (!Array.isArray(audit.claims)) add("claims", "必须是数组");
  if (claims.length === 0) add("claims", "必须至少包含一条已审计断言");
  const claimIds = new Set();
  const actualCounts = Object.fromEntries(VERDICTS.map((value) => [value, 0]));
  const actualLists = {
    disclosed_inference_ids: [],
    unsupported_inference_ids: [],
    contradicted_ids: [],
    unverifiable_ids: [],
  };

  claims.forEach((claim, index) => {
    const path = `claims[${index}]`;
    if (!isObject(claim)) {
      add(path, "必须是对象");
      return;
    }
    if (!CLAIM_ID.test(claim.claim_id ?? "")) {
      add(`${path}.claim_id`, "必须符合 CLM-YYYYMMDD-NNN 格式");
    } else if (claimIds.has(claim.claim_id)) {
      add(`${path}.claim_id`, "必须唯一");
    } else {
      claimIds.add(claim.claim_id);
    }
    for (const field of ["location", "text", "recommended_action"]) {
      if (!nonEmpty(claim[field])) add(`${path}.${field}`, "不能为空");
    }
    if (!CLAIM_TYPES.has(claim.claim_type)) add(`${path}.claim_type`, "取值无效");
    if (!CRITICALITIES.has(claim.criticality)) add(`${path}.criticality`, "取值无效");
    if (!VERDICTS.includes(claim.verdict)) {
      add(`${path}.verdict`, "取值无效");
    } else {
      actualCounts[claim.verdict] += 1;
      const listName = `${claim.verdict}_ids`;
      if (Object.hasOwn(actualLists, listName)) actualLists[listName].push(claim.claim_id);
    }

    const sourceIds = Array.isArray(claim.source_ids) ? claim.source_ids : [];
    if (!Array.isArray(claim.source_ids)) add(`${path}.source_ids`, "必须是数组");
    for (const sourceId of sourceIds) {
      if (!sourceById.has(sourceId)) {
        add(`${path}.source_ids`, `引用了未知来源 ${sourceId}`);
      }
    }
    if (["directly_supported", "scoped_support", "disclosed_inference"].includes(claim.verdict)
        && sourceIds.length === 0) {
      add(`${path}.source_ids`, `${claim.verdict} 至少需要一条来源`);
    }

    const relationships = Array.isArray(claim.evidence_relationships)
      ? claim.evidence_relationships : [];
    if (!Array.isArray(claim.evidence_relationships)) {
      add(`${path}.evidence_relationships`, "必须是数组");
    }
    relationships.forEach((relationship, relIndex) => {
      const relPath = `${path}.evidence_relationships[${relIndex}]`;
      if (!isObject(relationship)) {
        add(relPath, "必须是对象");
        return;
      }
      if (!sourceIds.includes(relationship.source_id)) {
        add(`${relPath}.source_id`, "还必须出现在 claim.source_ids 中");
      }
      if (!RELATIONSHIPS.has(relationship.relationship)) {
        add(`${relPath}.relationship`, "取值无效");
      }
      if (!nonEmpty(relationship.reason)) add(`${relPath}.reason`, "不能为空");
    });

    if (claim.verdict === "disclosed_inference") {
      if (!["derived", "recommendation", "hypothesis"].includes(claim.claim_type)) {
        add(`${path}.claim_type`, "已披露推断必须属于 derived、recommendation 或 hypothesis");
      }
      if (!stringArray(claim.premises) || claim.premises.length === 0) {
        add(`${path}.premises`, "已披露推断必须记录前提");
      }
      if (!nonEmpty(claim.inference)) add(`${path}.inference`, "必须说明推理过程");
      if (!nonEmpty(claim.disclosure_location)) {
        add(`${path}.disclosure_location`, "必须定位正文中的推断披露位置");
      }
    }
    const contradictionIds = Array.isArray(claim.contradiction_source_ids)
      ? claim.contradiction_source_ids : [];
    if (!Array.isArray(claim.contradiction_source_ids)) {
      add(`${path}.contradiction_source_ids`, "必须是数组");
    }
    for (const sourceId of contradictionIds) {
      if (!sourceById.has(sourceId)) {
        add(`${path}.contradiction_source_ids`, `引用了未知来源 ${sourceId}`);
      }
    }
    if (claim.verdict === "contradicted" && contradictionIds.length === 0) {
      add(`${path}.contradiction_source_ids`, "contradicted 结论必须包含冲突来源");
    }
  });

  if (!isObject(audit.summary)) {
    add("summary", "必须是对象");
  } else {
    if (audit.summary.total_claims !== claims.length) {
      add("summary.total_claims", `必须等于 ${claims.length}`);
    }
    if (!isObject(audit.summary.verdict_counts)) {
      add("summary.verdict_counts", "必须是对象");
    } else {
      for (const verdict of VERDICTS) {
        if (audit.summary.verdict_counts[verdict] !== actualCounts[verdict]) {
          add(`summary.verdict_counts.${verdict}`, `必须等于 ${actualCounts[verdict]}`);
        }
      }
    }
    for (const [name, ids] of Object.entries(actualLists)) {
      const recorded = audit.summary[name];
      if (!Array.isArray(recorded)
          || JSON.stringify([...recorded].sort()) !== JSON.stringify([...ids].sort())) {
        add(`summary.${name}`, `必须与 ${JSON.stringify(ids)} 完全一致`);
      }
    }
  }

  const requiredGate = expectedGate(actualCounts);
  if (!isObject(audit.gate)) {
    add("gate", "必须是对象");
  } else {
    if (!GATE_STATUSES.has(audit.gate.status)) add("gate.status", "取值无效");
    if (audit.gate.status !== requiredGate) {
      add("gate.status", `根据当前审计结论必须为 ${requiredGate}`);
    }
    if (audit.gate.completion_allowed !== (requiredGate === "passed")) {
      add("gate.completion_allowed", `必须为 ${requiredGate === "passed"}`);
    }
    if (!nonEmpty(audit.gate.reason)) add("gate.reason", "不能为空");
    if (!Array.isArray(audit.gate.checks) || audit.gate.checks.length === 0) {
      add("gate.checks", "必须至少包含一项检查");
    } else {
      audit.gate.checks.forEach((check, index) => {
        const path = `gate.checks[${index}]`;
        if (!isObject(check) || !nonEmpty(check.name) || !nonEmpty(check.detail)) {
          add(path, "必须包含非空的 name 和 detail");
        }
        if (!isObject(check) || !GATE_STATUSES.has(check.status)) {
          add(`${path}.status`, "必须是 passed、failed 或 blocked");
        }
      });
    }
  }

  return { errors, requiredGate, counts: actualCounts };
}

try {
  const args = parseArgs(process.argv.slice(2));
  const audit = loadJson(args.audit);
  const result = validate(audit, args.document);
  if (result.errors.length > 0) {
    console.error(JSON.stringify({ valid: false, ...result }, null, 2));
    process.exit(1);
  }
  console.log(JSON.stringify({
    valid: true,
    gate_status: audit.gate.status,
    completion_allowed: audit.gate.completion_allowed,
    counts: result.counts,
  }, null, 2));
  if (args.requirePass && audit.gate.status !== "passed") process.exit(2);
} catch (error) {
  usage();
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
