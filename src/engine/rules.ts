// Loads the versioned rule files. Numbers and shown text live in the JSON; logic in evaluate.ts.
import meta from '../../rules/dm-bp/2027-01-02.1/meta.json';
import redflags from '../../rules/dm-bp/2027-01-02.1/redflags.json';
import scores from '../../rules/dm-bp/2027-01-02.1/scores.json';
import bands from '../../rules/dm-bp/2027-01-02.1/bands.json';
import plan from '../../rules/dm-bp/2027-01-02.1/plan.json';
import questions from '../../rules/dm-bp/2027-01-02.1/questions.json';

export const rules = { meta, redflags, scores, bands, plan, questions };
export type Rules = typeof rules;

/** Find one rule row by id in a tier list. Throws if the rule file lacks it (a broken rule file must fail loud). */
export function ruleRow<T extends { id: string }>(list: T[], id: string): T {
  const row = list.find((r) => r.id === id);
  if (!row) throw new Error(`rule ${id} missing from rule file ${meta.rule_version}`);
  return row;
}
