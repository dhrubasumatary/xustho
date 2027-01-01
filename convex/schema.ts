// Saved visits for the xustho demo. Synthetic test patients only: every row
// carries synthetic: true. No login (demo). Shapes mirror src/engine/types.ts
// (frozen); deep answer values and the full EvalResult are stored as given.
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Answer<T> from types.ts: answered + value, or one of the empty statuses.
export const answerValidator = v.union(
  v.object({ status: v.literal("answered"), value: v.any() }),
  v.object({
    status: v.union(
      v.literal("skipped"),
      v.literal("not_asked"),
      v.literal("not_applicable"),
    ),
  }),
);

export const dispositionValidator = v.union(
  v.literal("in_progress"),
  v.literal("emergency"),
  v.literal("urgent"),
  v.literal("out_of_scope"),
  v.literal("stop_and_refer"),
  v.literal("hold"),
  v.literal("plan"),
);

// PlanLine and Plan from types.ts.
export const planLineValidator = v.object({
  id: v.string(),
  source_rows: v.array(v.string()),
  section: v.union(v.literal("diet"), v.literal("activity"), v.literal("other")),
  audience: v.union(v.literal("person"), v.literal("coach")),
  text: v.string(),
  after_doctor_ok: v.optional(v.boolean()),
  params: v.optional(v.record(v.string(), v.string())),
});

export const planValidator = v.object({
  id: v.string(),
  codes: v.array(v.string()),
  header: v.string(),
  lines: v.array(planLineValidator),
  missing_inputs: v.array(v.string()),
});

// One doctor change to the drafted plan.
export const doctorEditValidator = v.object({
  action: v.union(v.literal("removed"), v.literal("edited"), v.literal("added")),
  lineId: v.string(),
  before: v.optional(v.string()),
  after: v.optional(v.string()),
});

export default defineSchema({
  users: defineTable({}),
  visits: defineTable({
    ownerId: v.optional(v.id("users")),
    synthetic: v.literal(true),
    // Test patient label, e.g. "TP27". Never a real name.
    patientLabel: v.optional(v.string()),
    answers: v.record(v.string(), answerValidator),
    // Engine result: risk (disposition) and stops (fired rule ids) kept as
    // fields for the list; the whole EvalResult snapshot kept in result.
    disposition: dispositionValidator,
    stops: v.array(v.string()),
    result: v.any(),
    draftPlan: v.union(planValidator, v.null()),
    doctorEdits: v.array(doctorEditValidator),
    approvedPlan: v.union(planValidator, v.null()),
    doctorNote: v.optional(v.string()),
    ruleVersion: v.string(),
    createdAt: v.number(),
  }).index("by_owner_time", ["ownerId","createdAt"]),
});
