/**
 * "Denial code CO-45 meaning" pages (11 Dec 2026, daily SEO): one /guides page per
 * claim adjustment reason code (CARC) people type into search. Google autocomplete
 * fills "co 45 denial code", "co 97 denial code description", "pr 1 denial code" …
 * for every code below, and Clariti already shows for "what is an entity code in
 * medical billing" and EOB/denial questions.
 *
 * The unique element on every page is the code's official wording, quoted word for
 * word from the public X12 Claim Adjustment Reason Code list (x12.org, read 11 Dec
 * 2026), and the group-code meaning quoted from the Medicare Claims Processing
 * Manual, ch. 22, §60.1. Both are put on the page by denialPage(), so a page can't
 * ship without them, and nobody hand-copies the wording.
 *
 * Rules on top of topics.ts:
 * - Never tell anyone they don't owe money or shouldn't pay. Say what the code
 *   usually means, who the group code points at, and what to ask.
 * - These codes appear on provider remittances (835/ERA) and on many EOBs and
 *   denial letters. Write for the patient holding the paper, and be useful to the
 *   biller too, without inventing payer-specific rules.
 * - No CPT descriptors (AMA copyright); no invented rates, deadlines or statistics.
 *   Filing limits and appeal windows vary by plan — say so instead of naming one,
 *   unless the source on the page states it (Medicare: 12 months to file).
 * - Imports from topics.ts are type-only (topics.ts spreads this list into TOPICS).
 */

import { SHOT_BILL_NEXT_STEPS, SHOT_BILL_SUMMARY } from "@/lib/content/guide-shots";
import type { TopicGuide, TopicSource } from "@/lib/content/topics";
import { DENIAL_INPUTS_A } from "@/lib/content/topics-denials-a";
import { DENIAL_INPUTS_B } from "@/lib/content/topics-denials-b";
import { DENIAL_INPUTS_C } from "@/lib/content/topics-denials-c";
import { DENIAL_INPUTS_D } from "@/lib/content/topics-denials-d";

export const DENIAL_SOURCES = {
  carc: { label: "X12 — Claim Adjustment Reason Codes (official list)", url: "https://x12.org/codes/claim-adjustment-reason-codes" },
  rarc: { label: "X12 — Remittance Advice Remark Codes (official list)", url: "https://x12.org/codes/remittance-advice-remark-codes" },
  ch22: {
    label: "CMS — Medicare Claims Processing Manual, ch. 22 (remittance advice, group codes)",
    url: "https://www.cms.gov/Regulations-and-Guidance/Guidance/Manuals/Downloads/clm104c22.pdf",
  },
  internalAppeal: { label: "HealthCare.gov — Internal appeals", url: "https://www.healthcare.gov/appeal-insurance-company-decision/internal-appeals/" },
  medicareAppeal: { label: "Medicare.gov — How do I file an appeal?", url: "https://www.medicare.gov/claims-appeals/how-do-i-file-an-appeal" },
  ncci: { label: "CMS — National Correct Coding Initiative (NCCI) edits", url: "https://www.cms.gov/medicare/coding-billing/national-correct-coding-initiative-ncci-edits" },
  cob: { label: "HealthCare.gov — Coordination of benefits", url: "https://www.healthcare.gov/glossary/coordination-of-benefits/" },
  cobMedicare: { label: "CMS — Coordination of benefits and recovery overview", url: "https://www.cms.gov/medicare/coordination-benefits-recovery/overview" },
  necessary: { label: "HealthCare.gov — Medically necessary", url: "https://www.healthcare.gov/glossary/medically-necessary/" },
  priorAuth: { label: "HealthCare.gov — Prior authorization", url: "https://www.healthcare.gov/glossary/prior-authorization/" },
  lcd: { label: "CMS — Local coverage determinations", url: "https://www.cms.gov/medicare/coverage/determination-process/local" },
  pfs: { label: "CMS — Physician Fee Schedule", url: "https://www.cms.gov/medicare/payment/fee-schedules/physician" },
  deductible: { label: "HealthCare.gov — Deductible", url: "https://www.healthcare.gov/glossary/deductible/" },
  allowed: { label: "HealthCare.gov — Allowed amount", url: "https://www.healthcare.gov/glossary/allowed-amount/" },
  balance: { label: "HealthCare.gov — Balance billing", url: "https://www.healthcare.gov/glossary/balance-billing/" },
  network: { label: "HealthCare.gov — Network", url: "https://www.healthcare.gov/glossary/network/" },
  medicareCoverage: { label: "Medicare.gov — What Medicare covers", url: "https://www.medicare.gov/coverage" },
} satisfies Record<string, TopicSource>;

/** Group codes, quoted from the Medicare Claims Processing Manual, ch. 22, §60.1 (PI from the X12 list). */
const GROUPS = {
  CO: {
    name: "Contractual Obligation",
    quote:
      "“This group code shall be used when a contractual agreement between the payer and payee, or a regulatory requirement, resulted in an adjustment. Generally, these adjustments are considered a write off for the provider and are not billed to the patient.”",
  },
  PR: {
    name: "Patient Responsibility",
    quote:
      "“This group code shall be used when the adjustment represent an amount that may be billed to the patient or insured. This group would typically be used for deductible and copay adjustments.”",
  },
  OA: {
    name: "Other Adjustment",
    quote: "“This group code shall be used when no other group code applies to the adjustment.”",
  },
  PI: {
    name: "Payer Initiated Reductions",
    quote: "X12 lists PI simply as “Payer Initiated Reductions”: a reduction the payer made that is not written as the patient’s share.",
  },
} as const;

export type DenialGroup = keyof typeof GROUPS;

/**
 * Each code's description, copied word for word from the X12 CARC list on 11 Dec
 * 2026 (the "Usage" notes for billers are left off). Don't edit to paraphrase.
 */
export const CARC_WORDING: Record<string, string> = {
  "1": "Deductible Amount",
  "4": "The procedure code is inconsistent with the modifier used.",
  "11": "The diagnosis is inconsistent with the procedure.",
  "16": "Claim/service lacks information or has submission/billing error(s).",
  "18": "Exact duplicate claim/service (Use only with Group Code OA except where state workers' compensation regulations requires CO)",
  "22": "This care may be covered by another payer per coordination of benefits.",
  "27": "Expenses incurred after coverage terminated.",
  "29": "The time limit for filing has expired.",
  "45": "Charge exceeds fee schedule/maximum allowable or contracted/legislated fee arrangement.",
  "50": "These are non-covered services because this is not deemed a 'medical necessity' by the payer.",
  "96": "Non-covered charge(s).",
  "97": "The benefit for this service is included in the payment/allowance for another service/procedure that has already been adjudicated.",
  "109": "Claim/service not covered by this payer/contractor. You must send the claim/service to the correct payer/contractor.",
  "119": "Benefit maximum for this time period or occurrence has been reached.",
  "151": "Payment adjusted because the payer deems the information submitted does not support this many/frequency of services.",
  "167": "This (these) diagnosis(es) is (are) not covered.",
  "170": "Payment is denied when performed/billed by this type of provider.",
  "197": "Precertification/authorization/notification/pre-treatment absent.",
  "204": "This service/equipment/drug is not covered under the patient's current benefit plan",
  "234": "This procedure is not paid separately.",
  "236": "This procedure or procedure/modifier combination is not compatible with another procedure or procedure/modifier combination provided on the same day according to the National Correct Coding Initiative or workers compensation state regulations/ fee schedule requirements.",
  "242": "Services not provided by network/primary care providers.",
  "252": "An attachment/other documentation is required to adjudicate this claim/service.",
  "253": "Sequestration - reduction in federal payment",
};

export type DenialInput = {
  /** The CARC number, as a string: "45". Must be a key of CARC_WORDING. */
  code: string;
  /** The group code it is most often searched with: "CO-45". */
  group: DenialGroup;
  /** A few plain words for the kicker and captions: "charge over the allowed amount". */
  short: string;
  metaTitle: string;
  metaDescription: string;
  /** The direct answer, first paragraph. Stands alone as a snippet. */
  answer: string;
  why: string[];
  /** After the official wording and group-code paragraphs that denialPage() adds. */
  reading: string[];
  example?: TopicGuide["example"];
  notMean: string[];
  whereSeen?: string[];
  askProvider: string[];
  askInsurer: string[];
  faqs: TopicGuide["faqs"];
  sources: TopicSource[];
  /** Sibling slugs (denial-code-co-97 …) and other guides. The hub is added automatically. */
  related: string[];
};

export const DENIAL_HUB_SLUG = "claim-adjustment-reason-codes";

export function denialSlug(group: DenialGroup, code: string) {
  return `denial-code-${group.toLowerCase()}-${code}`;
}

function denialPage(input: DenialInput): TopicGuide {
  const label = `${input.group}-${input.code}`;
  const wording = CARC_WORDING[input.code];
  if (!wording) throw new Error(`No official CARC wording for ${input.code}`);
  const group = GROUPS[input.group];
  return {
    slug: denialSlug(input.group, input.code),
    category: "denials",
    metaTitle: input.metaTitle,
    metaDescription: input.metaDescription,
    kicker: `Denial code ${label}`,
    h1: `What does denial code ${label} mean?`,
    answer: input.answer,
    why: input.why,
    reading: [
      `The official wording. On the X12 list of claim adjustment reason codes, reason code ${input.code} reads: “${wording}”`,
      `The letters in front are the group code. ${input.group} stands for “${group.name}”. Medicare’s claims manual describes it like this: ${group.quote} The same reason code can come with a different group code (for example PR-${input.code} or OA-${input.code}), and the group code is what says who is expected to carry the amount.`,
      ...input.reading,
    ],
    example: input.example,
    notMean: input.notMean,
    whereSeen: [
      `A provider’s remittance advice (the 835 or ERA), on the line that was adjusted, as “${label}” with the amount next to it.`,
      "Your insurer’s EOB or denial letter, in the reason, remark or message-code column, with a key on the back or last page.",
      ...(input.whereSeen ?? []),
    ],
    questions: [
      { who: "Ask the provider’s billing office", items: input.askProvider },
      { who: "Ask your insurer", items: input.askInsurer },
    ],
    clariti: `Attach or photograph the EOB, denial letter or bill and Clariti explains each line in plain words, ${label} included, quoting the line it is reading and the code key printed on your document. It reads what the paperwork says; it doesn’t decide whether the denial was right or what you owe.`,
    ctaPrompt: `Got ${label} on an EOB or denial letter? Attach it or take a photo, and Clariti will explain the line and what to ask.`,
    faqs: input.faqs,
    sources: [DENIAL_SOURCES.carc, DENIAL_SOURCES.ch22, ...input.sources.filter((s) => s.url !== DENIAL_SOURCES.carc.url && s.url !== DENIAL_SOURCES.ch22.url)],
    related: [DENIAL_HUB_SLUG, ...input.related.filter((slug) => slug !== DENIAL_HUB_SLUG)],
    media: {
      ...SHOT_BILL_NEXT_STEPS,
      caption: `Clariti’s next steps for an invented clinic bill: compare it with the EOB, ask about a vague charge, keep a copy. A document with ${label} on it gets the same plain-language read.`,
      link: { href: "/example", label: "See a full example analysis" },
    },
  };
}

const INPUTS: DenialInput[] = [...DENIAL_INPUTS_A, ...DENIAL_INPUTS_B, ...DENIAL_INPUTS_C, ...DENIAL_INPUTS_D];
const PAGES = INPUTS.map(denialPage);

/** The family hub: what CARCs and group codes are, linking every code page. */
const HUB: TopicGuide = {
  slug: DENIAL_HUB_SLUG,
  category: "denials",
  metaTitle: "Denial codes list: CO, PR, OA reason codes explained",
  metaDescription:
    "What CO-45, CO-97, PR-1 and other claim denial codes mean, quoted from the official X12 list, plus who pays and what to ask. One page per code.",
  kicker: "Denial and adjustment codes",
  h1: "Denial codes explained: what CO, PR and OA codes mean",
  answer:
    "A denial code such as CO-45 has two parts: a group code (CO, PR, OA or PI) that says who is expected to carry the amount, and a claim adjustment reason code (45) that says why the insurer paid less than was billed. The reason codes come from one public list kept by X12, so CO-45 means the same thing on every US remittance, even when the EOB words it differently.",
  why: [
    "The codes reach patients second-hand. They are written for billing offices, on the electronic remittance (835) that comes back with the payment, and then copied onto EOBs and denial letters with little or no explanation.",
    "Most codes are not bad news. CO-45, the most common, is the in-network discount the provider agreed to; PR-1 is simply the part that went to your deductible. Only some codes mean a claim was actually refused, and many of those are paperwork problems the provider can fix and resubmit.",
    "The same reason number can carry different group codes. CO-50 and PR-50 share a reason (not medically necessary) but point at different people for the bill, which is why the letters matter as much as the number.",
  ],
  reading: [
    `Group codes. Medicare’s claims manual (ch. 22, §60.1) defines them. CO, “Contractual Obligation”: ${GROUPS.CO.quote} PR, “Patient Responsibility”: ${GROUPS.PR.quote} OA, “Other Adjustment”: ${GROUPS.OA.quote} PI is “Payer Initiated Reductions” on the X12 list.`,
    "Reason codes. The number after the group code is a claim adjustment reason code (CARC). Each guide below quotes that code’s official wording from the X12 list, explains it in plain words and lists what to ask.",
    "Remark codes. Letters-and-numbers codes such as N130, M15 or MA130 are remittance advice remark codes (RARCs). They add detail to a reason code; some reason codes (16, 96, 234, 252) must come with one. They are on a separate X12 list.",
    "Work line by line. Find the amount you’re asking about, read the group code to see who it points at, read the reason code for why, then check any remark code for the detail. A line that says PR is the one most likely to reach you as a bill.",
  ],
  example: {
    caption: "An invented remittance line for a clinic visit, read the way the guides below read it",
    rows: [
      { label: "Billed", value: "$250.00", reading: "What the clinic charged." },
      { label: "CO-45", value: "−$90.00", reading: "Above the in-network allowed amount; the clinic writes it off under its contract." },
      { label: "PR-1", value: "$60.00", reading: "Applied to the patient’s deductible; the clinic may bill the patient for it." },
      { label: "Paid", value: "$100.00", reading: "What the insurer paid the clinic." },
    ],
    takeaway: "Billed $250 = $90 contractual write-off + $60 patient deductible + $100 insurer payment. Only the PR line is expected to come back to the patient.",
  },
  notMean: [
    "That every code is a denial. Many codes explain discounts and cost sharing on claims that were paid.",
    "That CO always means you owe nothing in every case. Generally a CO amount is not billed to the patient, but ask the provider and insurer about your own claim before you pay or refuse to pay anything.",
    "That a code is a judgement about your health. These codes are about payment and paperwork.",
  ],
  whereSeen: [
    "Provider remittance advice (835/ERA) and paper remittances, next to each adjusted amount.",
    "EOBs, denial letters and Medicare Summary Notices, in the reason or message-code column, with a key on the back or last page.",
  ],
  questions: [
    {
      who: "Ask the provider’s billing office",
      items: ["Which group and reason code is on the line you are billing me for?", "Is this a denial you can correct and resubmit?"],
    },
    {
      who: "Ask your insurer",
      items: ["What does this code mean on my claim, in writing?", "If it is a denial, how do I appeal and by when?"],
    },
  ],
  clariti:
    "Attach an EOB, denial letter or bill and Clariti explains each coded line in plain words, quoting the line and the code key printed on your document. It reads what the paperwork says; it doesn’t decide whether a denial was right.",
  ctaPrompt: "Got an EOB or denial letter full of codes? Attach it, and Clariti will explain each line it can read.",
  faqs: [
    {
      question: "What is the difference between a CARC and a RARC?",
      answer:
        "A claim adjustment reason code (CARC), such as 45 or 97, says why an amount was adjusted. A remittance advice remark code (RARC), such as N130 or M15, adds detail. Some reason codes must come with a remark code.",
    },
    {
      question: "Does CO mean I don’t have to pay?",
      answer:
        "Medicare’s manual says CO adjustments are generally a write-off for the provider and not billed to the patient. Check the line on your own EOB and ask the provider if a CO amount appears on your bill.",
    },
    {
      question: "Where is the official list of denial codes?",
      answer:
        "X12 publishes the claim adjustment reason codes and the remittance advice remark codes on its website, and updates them three times a year. Each guide here links the list.",
    },
    {
      question: "What is an entity code in medical billing?",
      answer:
        "Entity codes are another X12 code set used on claim status responses to say who a message is about, such as the billing provider, the patient or the subscriber. They are not denial reasons; the reason for a payment change is in the CARC.",
    },
  ],
  sources: [DENIAL_SOURCES.carc, DENIAL_SOURCES.rarc, DENIAL_SOURCES.ch22, DENIAL_SOURCES.internalAppeal],
  related: [...PAGES.map((page) => page.slug), "claim-denied-on-eob", "eob-remark-codes"],
  media: {
    ...SHOT_BILL_SUMMARY,
    caption: "Clariti’s summary of an invented clinic bill, including the insurance adjustment. Coded EOB and remittance lines get the same plain-language read.",
    link: { href: "/example", label: "See a full example analysis" },
  },
};

export const DENIAL_TOPICS: TopicGuide[] = [HUB, ...PAGES];
