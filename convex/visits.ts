import { getAuthUserId } from '@convex-dev/auth/server'
import { ConvexError } from 'convex/values'
import type { QueryCtx } from './_generated/server'

async function owner(ctx: QueryCtx) {
  const id = await getAuthUserId(ctx)
  if (!id || !(await ctx.db.get("users",id))) throw new ConvexError("Sign in required")
  return id
}


import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import {
  answerValidator,
  dispositionValidator,
  doctorEditValidator,
  planValidator,
} from "./schema";

// The 28 question ids in types.ts Answers: S01-S10, M01-M04, T01-T07, P01-P07.
const QUESTION_ID = /^(S(0[1-9]|10)|M0[1-4]|T0[1-7]|P0[1-7])$/;
const MAX_TEXT = 2000;
export const currentUser = query({args:{},handler:async ctx=>await owner(ctx)})

export const saveVisit = mutation({
  args: {
    synthetic: v.literal(true),
    patientLabel: v.optional(v.string()),
    answers: v.record(v.string(), answerValidator),
    disposition: dispositionValidator,
    stops: v.array(v.string()),
    result: v.any(),
    draftPlan: v.union(planValidator, v.null()),
    doctorEdits: v.array(doctorEditValidator),
    approvedPlan: v.union(planValidator, v.null()),
    doctorNote: v.optional(v.string()),
    ruleVersion: v.string(),
  },
  returns: v.id("visits"),
  handler: async (ctx, args) => {
    const ownerId=await owner(ctx);
    for (const key of Object.keys(args.answers)) {
      if (!QUESTION_ID.test(key)) throw new Error(`Unknown question id: ${key}`);
    }
    if (args.patientLabel !== undefined && args.patientLabel.length > 40) {
      throw new Error("patientLabel too long");
    }
    if (args.doctorNote !== undefined && args.doctorNote.length > MAX_TEXT) {
      throw new Error("doctorNote too long");
    }
    if (args.disposition === "plan" && args.approvedPlan === null) {
      throw new Error("A plan visit needs an approvedPlan");
    }
    return await ctx.db.insert("visits", { ...args, ownerId, createdAt: Date.now() });
  },
});

// Newest first, small fields only.
export const listVisits = query({
  args: { limit: v.optional(v.number()) },
  returns: v.array(
    v.object({
      _id: v.id("visits"),
      createdAt: v.number(),
      patientLabel: v.optional(v.string()),
      disposition: dispositionValidator,
      stops: v.array(v.string()),
      planId: v.union(v.string(), v.null()),
      ruleVersion: v.string(),
      synthetic: v.literal(true),
    }),
  ),
  handler: async (ctx, { limit }) => {
    const ownerId=await owner(ctx);
    const n = Math.min(Math.max(Math.floor(limit ?? 50), 1), 200);
    const rows = await ctx.db
      .query("visits")
      .withIndex("by_owner_time",q=>q.eq("ownerId",ownerId))
      .order("desc")
      .take(n);
    return rows.map((r) => ({
      _id: r._id,
      createdAt: r.createdAt,
      patientLabel: r.patientLabel,
      disposition: r.disposition,
      stops: r.stops,
      planId: r.approvedPlan?.id ?? null,
      ruleVersion: r.ruleVersion,
      synthetic: r.synthetic,
    }));
  },
});

// Whole visit, or null when the id is unknown.
export const getVisit = query({
  args: { id: v.id("visits") },
  handler: async (ctx, { id }) => {
    const ownerId=await owner(ctx);
    const row=await ctx.db.get(id);
    return row?.ownerId===ownerId ? row : null;
  },
});
