// Xustho engine contract: the input and output of evaluate().
// Draft, not medically reviewed. Synthetic test patients only.
// Owner: Builder E. FROZEN after first report: change only by telling the conductor.
// Source of the rules: research/11-rules.md (answer codes table, sections 0, A-D).

// ---------------------------------------------------------------- answers in

/**
 * Status of one question (check-F F3).
 * - answered:       a value is given (including "none" and "notsure").
 * - skipped:        the question was shown and left blank. Feeds the blank rule (S1).
 * - not_asked:      not reached yet on a partial visit. Never counts as blank.
 *                   On a complete visit a not_asked S01-S10, M01 or M04 is read as blank.
 * - not_applicable: skipped by the flow itself (S06 when S05 = M; T05 and T07 when S08 dm = yes).
 *                   Never counts as blank.
 */
export type AnswerStatus = 'answered' | 'skipped' | 'not_asked' | 'not_applicable';

export type Answer<T> =
  | { status: 'answered'; value: T }
  | { status: 'skipped' | 'not_asked' | 'not_applicable' };

export type Tri = 'yes' | 'no' | 'notsure';
export type YesNo = 'yes' | 'no';

/** A tick question: "none", "notsure", or a non-empty list of tick codes. */
export type Ticks<T extends string> = 'none' | 'notsure' | T[];

export type S01Tick =
  | 'chest' | 'armjaw' | 'breath' | 'sweat' | 'sick'
  | 'weak1side' | 'confused' | 'vision' | 'balance' | 'headache2'
  | 'sevhead' | 'faint' | 'dizzy' | 'blurred' | 'ears' | 'nosebleed' | 'anxious' | 'uneven';

export type S02Tick =
  | 'thirst' | 'urine' | 'dry' | 'flush' | 'headache' | 'muscle' | 'tired'
  | 'sickvomit' | 'nokeep' | 'stomach' | 'fastbreath' | 'fruity' | 'confused' | 'wtloss';

export type S03Tick = 'shaky' | 'hungry' | 'tired' | 'dizzy' | 'heart' | 'noself' | 'faintfit' | 'glucagon';

export type P01Tick =
  | 'htn' | 'chol' | 'prediab' | 'pcos' | 'acan' | 'apnoea' | 'hormone'
  | 'arthritis' | 'asthma' | 'other' | 'gdm' | 'bigbaby';

export type P06Tick = 'knee' | 'back' | 'joint' | 'breath' | 'chest' | 'docno';

export type S10Event = 'mi' | 'hf' | 'angio' | 'surgery' | 'stroke';

/** The UI joins the S01a-S01c group screens into this one answer (F §1b). */
export interface S01Value {
  ticks: Ticks<S01Tick>;
  /** "Did any of these start and then go away?" null = blank. */
  gone: YesNo | null;
}

/** The UI joins S02a-S02d into this one answer (F §1b). null sub-field = blank. */
export interface S02Value {
  ticks: Ticks<S02Tick>;
  ketone: 'high' | 'nothigh' | 'nottested' | null;
  sicknow: Tri | null;
}

export interface S08Value {
  dm: Tri | null;
  ins: Tri | null;
  med: Tri | null;
  /** Free text, shown to the clinician only. */
  medName?: string;
}

export type S10Value =
  | 'none'
  | 'notsure'
  | { events: S10Event[]; /** 'MM-YYYY' or 'unknown' */ date: string; cleared: Tri | null };

export interface BpReading { sys: number; dia: number }

/** Two readings are expected. Fewer than 2 is read as "M01 missing" (S1). */
export interface M01Value { readings: BpReading[] }

export interface M02Value { heightCm: number; weightKg: number }

/** M04: 'none' = no recent result (an answer, not blank). */
export type M04Value =
  | 'none'
  | {
      rpg?: number; // random glucose, mg/dL
      fpg?: number; // fasting glucose, mg/dL
      a1c?: number; // HbA1c, %
      /** Staff mark: unit unclear or values conflict (S1). */
      unclear?: boolean;
    };

export interface P02Medicine { name: string; withFood: Tri }
export interface P02Value {
  meds: P02Medicine[]; // empty = "meds=none"
  /** Staff mark: medicines unclear (S1). */
  unclear?: boolean;
  bptx: Tri | null;
}

export interface P04Value { food: 'veg' | 'eggs' | 'nonveg'; local: string }
export interface P05Value { type: string; days: number; min: number }
export interface P07Value { work: string; shift: YesNo; sleep: string; heat: YesNo }

export interface Answers {
  S01: Answer<S01Value>;
  S02: Answer<S02Value>;
  S03: Answer<Ticks<S03Tick>>;
  S04: Answer<number | 'notsure'>;
  S05: Answer<'F' | 'M' | 'O'>;
  S06: Answer<Tri>;
  S07: Answer<Tri>;
  S08: Answer<S08Value>;
  S09: Answer<'now' | 'past' | 'no' | 'notsure'>;
  S10: Answer<S10Value>;
  M01: Answer<M01Value>;
  M02: Answer<M02Value>;
  M03: Answer<number>;
  M04: Answer<M04Value>;
  T01: Answer<'never' | 'past' | 'sometimes' | 'daily'>;
  T02: Answer<YesNo>;
  T03: Answer<'lt150' | 'ge150'>;
  T04: Answer<YesNo>;
  T05: Answer<'none' | 'one' | 'both' | 'notsure'>;
  T06: Answer<YesNo>;
  T07: Answer<'strenuous' | 'sedentary'>;
  P01: Answer<Ticks<P01Tick>>;
  P02: Answer<P02Value>;
  /** Diet grid, history only in the demo (no points, no rule). Passed through untouched. */
  P03: Answer<Record<string, string>>;
  P04: Answer<P04Value>;
  P05: Answer<P05Value>;
  P06: Answer<Ticks<P06Tick>>;
  P07: Answer<P07Value>;
}

export type QuestionId = keyof Answers;

export interface Visit {
  /**
   * false = partial visit (called after each screen): only tier 1 runs, on what is
   * answered so far; not_asked is ignored (F3, G2).
   * true = all screens done: the whole engine runs on all answers (check-AC G1).
   */
  complete: boolean;
  answers: Answers;
}

// ---------------------------------------------------------------- result out

/**
 * U6 (owner 2027-01-01 19:16): a red flag never blocks, so there are only two outcomes.
 * in_progress = partial visit; plan = complete visit, always with a drafted plan.
 */
export type Disposition = 'in_progress' | 'plan';

/** What a red flag's tier used to stop as. Now only a label on the flag. */
export type RedFlagLevel = 'emergency' | 'urgent' | 'out_of_scope' | 'stop_and_refer' | 'hold';

export type Tier = 1 | 2 | 3 | 4 | 5;

export interface RuleHit {
  id: string; // e.g. 'E1', 'U5', 'X1', 'H3', 'S1'
  tier: Tier;
  /** Shown text from the rule file ("then" column of 11-rules.md). */
  text: string;
  /** e.g. '07 E1 (WHO 2025)' */
  source: string;
  /** S1 only: which S1 lines fired (e.g. 'notsure:S06', 'blank:M01', 'p06', 'glucose200'). */
  reasons?: string[];
}

export interface FiredByTier { 1: RuleHit[]; 2: RuleHit[]; 3: RuleHit[]; 4: RuleHit[]; 5: RuleHit[] }

export interface ScoreItem {
  id: string; // 'CB-1'... or 'ID-1'...
  /** null = not scored (e.g. waist with S05 = O, IDRS waist gap, T05 notsure). */
  points: number | null;
  /** Highest points the item can give (used for the undecided range). */
  max: number;
}

export interface CbacResult {
  /** scored: all items; incomplete: some item not scored; not_scored: S04 < 30. */
  status: 'scored' | 'incomplete' | 'not_scored';
  reason?: string; // shown text, e.g. 'not scored (age under 30)'
  items: ScoreItem[];
  /** Sum of the scored items (CB-T). For incomplete, the known sum. */
  total: number | null;
  /** CB-P: total above 4. undecided when a missing item could change it. */
  priority: 'yes' | 'no' | 'undecided' | null;
}

export interface IdrsResult {
  /** skipped: S08 dm = yes. not_scored: age under 20. */
  status: 'scored' | 'incomplete' | 'not_scored' | 'skipped';
  reason?: string;
  items: ScoreItem[];
  total: number | null; // ID-T (known sum when incomplete)
  /** Known sum to known sum + max of missing items. Same number twice when scored. */
  range: [number, number] | null;
  /** ID-C: total >= 60. */
  cut: 'at_or_above' | 'below' | 'undecided' | null;
}

export interface BandHit {
  id: string; // 'DM-S', 'DM-F1', 'DM-F2', 'DM-A1', 'DM-A2', 'BP-0', 'BP-1', 'BP-2'
  text: string; // shown text from bands.json
  /** DM-S only: factors that fired, e.g. [{code:'C04', label:'BMI', value:'25.8'}]. */
  factors?: { code: string; label: string; value: string }[];
  /** Number to show next to the band (e.g. fasting 126, HbA1c 7.2, reading 142). */
  value?: string;
}

export interface FlagHit { id: string; text: string; source: string }

export interface PlanLine {
  id: string; // line id inside plan.json, e.g. 'D1', 'P6a', 'SALT', 'TARGET', 'P4-BP1'
  /** 05-dos-donts.csv row ids this line comes from, e.g. ['05 D1']. */
  source_rows: string[];
  section: 'diet' | 'activity' | 'other';
  /** 'person' lines are shown and printed; 'coach' lines are for the coach only. */
  audience: 'person' | 'coach';
  text: string;
  /** LH: show as "after your doctor's OK" (prefix text in plan.json). */
  after_doctor_ok?: boolean;
  /** Values to show with the line (e.g. P07 work and sleep times). */
  params?: Record<string, string>;
  /**
   * U6 (audit K10, finding 8, K5): the line is in the plan but starts off (Removed, with Undo).
   * LX = a doctor said not to exercise; SR = heavy work in heat; X1 = pregnant; X2 = under 18;
   * NA = the answer it needs is not asked yet; PICK = two sources differ, the doctor picks;
   * RARE = the diet grid says the person rarely has it (sweets 1-2 days a week or never).
   */
  off?: 'LX' | 'SR' | 'X1' | 'X2' | 'NA' | 'PICK' | 'RARE';
  /**
   * U6 (owner 19:35): plain "because" words from this patient's answers, e.g. ['vegetarian'],
   * ['shift or night work'], ['BP 150/95 and 148/92']. ['in every plan'] when no answer picked it.
   * U7 can add more answer-driven words here without changing the shape.
   */
  because?: string[];
  /** Do or don't, from the 05 row's action column. Plan screens group Food / Activity by this. */
  kind?: 'do' | 'dont';
}

export interface Plan {
  id: string; // e.g. 'PL-V-A0-L0-TD-S5' or 'PL-E-A1-LH-TS-SR+DM'
  codes: string[]; // rule-id form: ['PL-V','PL-A0','PL-L0','PL-TD','PL-S5','PL+PD']
  header: string; // the Draft label
  lines: PlanLine[];
  /** Plan inputs that were blank, so that part was left out (UI should not allow this). */
  missing_inputs: string[];
}

export interface ReferralReadings {
  /** M01 readings as given (no label). Empty when not taken yet. */
  bp: BpReading[];
  /** M04 as given, or null when none / not taken. */
  sugar: { rpg?: number; fpg?: number; a1c?: number } | null;
}

export interface EvalResult {
  engine_revision?: string;
  change_reason?: string;
  condition_pack: 'dm-bp';
  rule_version: string; // '2027-01-02.1'
  /** true = visit was partial; the list is what was found so far, not complete (G2). */
  found_so_far: boolean;
  disposition: Disposition;
  /** Shown heading for the disposition ('In progress' or 'Draft plan for the coach or doctor'). */
  disposition_text: string;
  fired: FiredByTier;
  /**
   * Every red flag that fired, most urgent tier first (1, 2, 3, 5, 4). Each has its rule id,
   * the rule's own action line (text), source, S1 reasons and the level it used to stop as.
   * What was ticked or read: the answers and `readings`. A red flag never withholds the plan.
   */
  red_flags: (RuleHit & { level: RedFlagLevel })[];
  /**
   * Flat id list: red flag ids (tier order 1, 2, 3, 5, 4), then CB-T, CB-P, ID-T, ID-C, bands,
   * flags, plan codes. Partial visit: tier 1 ids only.
   */
  rule_ids_fired: string[];
  /** BP readings and sugar as given. Numbers only, no label (G4-3). */
  readings: ReferralReadings;
  /** BMI in kg/m², not rounded; null if M02 missing. */
  bmi: number | null;
  /** Complete visits only; null on a partial visit. */
  cbac: CbacResult | null;
  idrs: IdrsResult | null;
  bands: BandHit[];
  flags: FlagHit[];
  /** Always drafted on a complete visit; null on a partial visit. */
  plan: Plan | null;
  /** 'Draft, not medically reviewed. For your coach or doctor to check.' */
  draft_label: string;
}
