import type { DenialInput } from "@/lib/content/topics-denials";

/**
 * Denial code pages, batch D (11 Dec 2026): CO-204, CO-234, CO-236, CO-242, CO-252, CO-253.
 * Source objects are written inline (copied from DENIAL_SOURCES) to avoid an import cycle.
 */
const S = {
  rarc: { label: "X12 — Remittance Advice Remark Codes (official list)", url: "https://x12.org/codes/remittance-advice-remark-codes" },
  internalAppeal: { label: "HealthCare.gov — Internal appeals", url: "https://www.healthcare.gov/appeal-insurance-company-decision/internal-appeals/" },
  medicareAppeal: { label: "Medicare.gov — How do I file an appeal?", url: "https://www.medicare.gov/claims-appeals/how-do-i-file-an-appeal" },
  ncci: { label: "CMS — National Correct Coding Initiative (NCCI) edits", url: "https://www.cms.gov/medicare/coding-billing/national-correct-coding-initiative-ncci-edits" },
  pfs: { label: "CMS — Physician Fee Schedule", url: "https://www.cms.gov/medicare/payment/fee-schedules/physician" },
  network: { label: "HealthCare.gov — Network", url: "https://www.healthcare.gov/glossary/network/" },
  balance: { label: "HealthCare.gov — Balance billing", url: "https://www.healthcare.gov/glossary/balance-billing/" },
  medicareCoverage: { label: "Medicare.gov — What Medicare covers", url: "https://www.medicare.gov/coverage" },
};

export const DENIAL_INPUTS_D: DenialInput[] = [
  {
    code: "204",
    group: "CO",
    short: "not covered by your plan",
    metaTitle: "CO-204 denial code: not covered under your plan",
    metaDescription:
      "CO-204 and PR-204 explained: why a service falls outside your benefit plan, who the group code points at, and what to ask before you pay or appeal.",
    answer:
      "CO-204 means the insurer says the service, equipment or drug isn’t covered under your current benefit plan, so it paid nothing for that line. With the CO group code the amount is generally treated as the provider’s write-off; the same reason with PR (PR-204) generally means the plan expects you to carry it.",
    why: [
      "It sounds like a final verdict on your treatment. It isn’t: 204 is about what your particular plan’s benefits include, not about whether the care was needed or done well.",
      "It is easily confused with CO-50 (not medically necessary) and CO-96 (non-covered charges). 204 points specifically at the benefit plan you have now, so the usual question is what the plan document excludes, and whether the plan on file is the right one.",
      "People also search “PR 204”. That version is the one most likely to arrive as a bill, because PR is the patient-responsibility group.",
    ],
    reading: [
      "Find the line with 204 and read the group code first. CO means the insurer is pointing the amount at the provider; PR means it is pointing it at you. The paid column for that line will usually be zero.",
      "Common causes: a benefit the plan simply excludes (some plans leave out hearing aids, adult dental or certain drugs), a service billed under the wrong plan after a job or plan change, or a benefit that applies only under a separate rider or card, such as vision or pharmacy.",
      "What usually happens next: if the insurer has the wrong plan on file, the provider can resubmit once it is updated. If the exclusion is real, you can still ask the insurer for the plan language it relied on and use your plan’s internal appeal if you think the service should be covered. Appeal deadlines vary by plan; your denial letter or EOB states yours.",
    ],
    example: {
      caption: "An invented EOB with two lines from one visit: a covered visit and an item the plan excludes",
      rows: [
        { label: "Visit — billed", value: "$150.00", reading: "The clinic’s charge for the appointment." },
        { label: "Visit — CO-45", value: "−$45.00", reading: "Above the in-network allowed amount; written off under the contract." },
        { label: "Visit — paid", value: "$105.00", reading: "What the plan paid for the visit." },
        { label: "Device — PR-204", value: "$1,800.00", reading: "Not a benefit of this plan; the whole line points at the patient." },
      ],
      takeaway:
        "Visit: $150 billed = $45 write-off + $105 paid. Device: the plan paid $0 and listed the full $1,800 under PR-204. Total billed $1,950; the plan paid $105.",
    },
    notMean: [
      "That your doctor ordered something unnecessary. Medical necessity denials use other codes, such as 50.",
      "That no plan would ever cover it. It is about your current plan’s benefits.",
      "That the denial can’t be wrong. Plans on file and benefit riders get mixed up; ask.",
    ],
    askProvider: [
      "Which insurance plan did you bill, and is that the plan I had on the date of service?",
      "Did you tell me before the service that it might not be covered by my plan?",
      "Is this line CO-204 or PR-204 on your remittance, and what are you billing me?",
    ],
    askInsurer: [
      "Which section of my plan excludes this service, equipment or drug? Please send it in writing.",
      "Is this covered under another part of my coverage, such as a pharmacy, vision or dental benefit?",
      "How do I file an internal appeal, and what is the deadline on my plan?",
    ],
    faqs: [
      {
        question: "What is the difference between CO-204 and PR-204?",
        answer:
          "Both say the service isn’t covered under your current plan. CO generally means the amount is the provider’s write-off; PR means the plan expects the patient to pay it.",
      },
      {
        question: "Can I be billed for CO-204?",
        answer:
          "CO amounts are generally not billed to the patient, but your agreement with the provider can matter. If a CO-204 amount appears on your bill, ask the billing office why before paying.",
      },
      {
        question: "Can I appeal a 204 denial?",
        answer:
          "Yes, you can ask for an internal appeal, especially if you think the plan on file was wrong or the plan language actually includes the service. The deadline depends on your plan.",
      },
    ],
    sources: [S.internalAppeal, S.medicareCoverage],
    related: ["denial-code-co-96", "denial-code-co-50", "denial-code-co-109", "patient-responsibility-on-eob", "how-to-dispute-a-medical-bill"],
  },
  {
    code: "234",
    group: "CO",
    short: "not paid separately",
    metaTitle: "CO-234 denial code: why a procedure isn’t paid separately",
    metaDescription:
      "CO-234 means a procedure is bundled into other payment. See how it differs from CO-97 and CO-236, which remark code to look for, and what to ask.",
    answer:
      "CO-234 means the insurer won’t pay this procedure on its own line because its payment rules treat it as part of something else, so the line is adjusted to zero. Under the CO group code that amount is generally the provider’s write-off rather than a charge passed to you.",
    why: [
      "It looks like a refusal to pay for something that was done. Usually the work was paid for, just inside another payment, such as a visit, a facility payment or a global surgical period.",
      "It sits very close to CO-97 (included in another service already processed) and CO-236 (a coding-edit conflict on the same day). 234 is the broader “not separately payable” reason; the detail sits in the remark code beside it.",
      "Patients sometimes see the billed amount for the line and assume it is coming to them. The group code says otherwise, generally.",
    ],
    reading: [
      "Look for the remark code on the same line. Reason 234 is one of the codes that has to come with a remark code, and that remark code is what says why the line isn’t paid on its own. The key on your EOB or the X12 remark code list explains it.",
      "Common causes: supplies or minor services the payer counts as part of a larger procedure, a service inside a surgery’s follow-up period, or items paid through a facility or bundled rate.",
      "What usually happens next: often nothing — the provider writes it off. If the provider believes the service was separate and distinct, it can correct the claim (sometimes with a modifier and supporting notes) or appeal.",
    ],
    notMean: [
      "That the procedure wasn’t done or wasn’t needed.",
      "That you owe the billed amount for that line.",
      "That the whole claim was denied. Usually only that one line is zero.",
      "That billing it was fraud. Bundling rules are complex and payers differ.",
    ],
    askProvider: [
      "What remark code came with CO-234, and which service is this line considered part of?",
      "Has this line been written off, or is any of it on my statement?",
      "Do you plan to correct or appeal it?",
    ],
    askInsurer: [
      "Which service on my claim was this procedure’s payment included in?",
      "Is any amount on this line listed as my responsibility?",
    ],
    faqs: [
      {
        question: "Is CO-234 a denial?",
        answer:
          "It is a zero payment on that line, so many people call it a denial, but it usually means the payment is bundled into another service rather than refused.",
      },
      {
        question: "What is the difference between CO-234 and CO-97?",
        answer:
          "CO-97 says the benefit is included in another service already processed. CO-234 says the procedure isn’t paid separately, and relies on a remark code to say why.",
      },
      {
        question: "Should I pay a CO-234 line on my bill?",
        answer:
          "CO amounts are generally not billed to patients. If it shows up on a statement, ask the billing office to explain it before you pay.",
      },
    ],
    sources: [S.rarc, S.ncci, S.pfs],
    related: ["denial-code-co-97", "denial-code-co-236", "denial-code-co-4", "eob-remark-codes", "claim-denied-on-eob"],
  },
  {
    code: "236",
    group: "CO",
    short: "codes can’t be billed together",
    metaTitle: "CO-236 denial code: NCCI edit conflict, explained",
    metaDescription:
      "CO-236 means two procedures or modifiers clash under NCCI coding edits on the same day. How providers fix it, when a modifier applies, and what to ask.",
    answer:
      "CO-236 means a procedure, or a procedure-and-modifier combination, on your claim conflicts with another one billed for the same day under the National Correct Coding Initiative (NCCI) edits or a workers’ compensation fee schedule, so that line wasn’t paid. As a CO adjustment it is generally the provider’s write-off, not your share.",
    why: [
      "The word “not compatible” sounds medical, as if the two treatments clashed. It is a coding rule: CMS publishes NCCI edits listing code pairs that generally shouldn’t be paid together on the same day for the same patient.",
      "It overlaps with CO-97 and CO-234, which also leave a line unpaid because it is counted as part of something else. 236 names the cause precisely: an NCCI (or state workers’ comp) edit on that date.",
    ],
    reading: [
      "Check the date of service and the other lines on the claim. CO-236 usually sits on one line of a pair, while the other line of the pair is paid normally.",
      "Common causes: two related procedures billed together where one is considered part of the other, a missing or wrong modifier on a service that really was separate (for example, a different site or a separate session), or a modifier used where the edit doesn’t allow one.",
      "What usually happens next: if the two services were genuinely distinct and the edit allows a modifier, the provider can correct the claim with the right modifier and notes and resubmit. If the edit applies, the line generally stays written off.",
    ],
    example: {
      caption: "An invented remittance for two procedures on the same day, one of them caught by a coding edit",
      rows: [
        { label: "Line 1 — billed", value: "$400.00", reading: "The main procedure." },
        { label: "Line 1 — CO-45", value: "−$140.00", reading: "Above the contracted rate; written off." },
        { label: "Line 1 — paid", value: "$260.00", reading: "The plan’s payment for the main procedure." },
        { label: "Line 2 — CO-236", value: "−$180.00", reading: "The second procedure clashes with line 1 under an NCCI edit; nothing paid." },
      ],
      takeaway:
        "Line 1: $400 billed = $140 write-off + $260 paid. Line 2: the full $180 is adjusted under CO-236 and $0 is paid. The plan paid $260 in total, and neither adjustment is listed as the patient’s share.",
    },
    notMean: [
      "That the two treatments were unsafe together.",
      "That one of the procedures didn’t happen.",
      "That you owe the unpaid line. CO generally points at the provider.",
    ],
    askProvider: [
      "Which other procedure on the same day triggered the CO-236 edit?",
      "Were the two services separate (different site or session), and will you resubmit with a modifier?",
      "Is any of the CO-236 amount on my statement?",
    ],
    askInsurer: [
      "Which line on my claim did this procedure conflict with?",
      "Is any amount on this claim listed as my responsibility because of this edit?",
    ],
    faqs: [
      {
        question: "What does NCCI mean on a denial?",
        answer:
          "The National Correct Coding Initiative is a CMS program of coding edits that flag procedure pairs that generally shouldn’t be paid together on the same day. CO-236 cites those edits.",
      },
      {
        question: "Can CO-236 be fixed?",
        answer:
          "Sometimes. If the services really were distinct and the edit allows a modifier, the provider can correct and resubmit. If not, the line generally stays unpaid and written off.",
      },
      {
        question: "Can I be billed for CO-236?",
        answer:
          "CO adjustments are generally not billed to patients. If one appears on your statement, ask the billing office to explain it before paying.",
      },
    ],
    sources: [S.ncci, S.internalAppeal],
    related: ["denial-code-co-234", "denial-code-co-97", "denial-code-co-4", "cpt-code-on-medical-bill", "claim-denied-on-eob"],
  },
  {
    code: "242",
    group: "CO",
    short: "provider not in network",
    metaTitle: "CO-242 denial code: services outside your network or PCP",
    metaDescription:
      "CO-242 means the care wasn’t from a network or primary care provider. What referrals have to do with it, balance-billing protections, and what to ask.",
    answer:
      "CO-242 means the insurer didn’t pay because the service wasn’t provided by a provider in your plan’s network, or wasn’t through your assigned primary care provider (PCP) when your plan requires that. With the CO group code the amount is generally treated as the provider’s write-off; if the line says PR-242, it is pointed at you.",
    why: [
      "Many people don’t know their plan only pays for in-network care, or that it requires care to go through a named primary care provider or a referral from one.",
      "It can look like a mistake when the provider told you it “takes your insurance”. Accepting an insurer is not always the same as being in your specific plan’s network.",
      "It is easily mixed up with CO-197 (no prior authorization) and CO-109 (wrong payer). 242 is specifically about who provided the care.",
    ],
    reading: [
      "Check the provider name on the line and your plan type. Plans that only pay for in-network care, or that tie you to a PCP, are where 242 shows up most.",
      "Common causes: a provider outside the network, a specialist visit without the PCP referral the plan requires, a PCP on file at the insurer that isn’t the one you saw, or an out-of-date network directory.",
      "What usually happens next: if the PCP on file or a referral was missing by mistake, the insurer may reprocess once it is fixed. Emergency care and some out-of-network care at in-network facilities have federal surprise-billing protections; if that applies, ask about the No Surprises Act. Otherwise you can appeal through your plan; deadlines vary.",
    ],
    example: {
      caption: "An invented denial letter extract for a specialist visit without a PCP referral",
      rows: [
        { label: "Provider", value: "Specialist clinic", reading: "Not the patient’s assigned primary care provider." },
        { label: "Billed", value: "$320.00", reading: "The clinic’s charge for the visit." },
        { label: "CO-242", value: "−$320.00", reading: "Not provided by or through the network/PCP; the whole line is adjusted." },
        { label: "Plan paid", value: "$0.00", reading: "Nothing was paid on this visit." },
      ],
      takeaway:
        "$320 billed = $320 adjusted under CO-242 + $0 paid. Because the group code is CO, the adjustment is pointed at the provider rather than listed as the patient’s share.",
    },
    notMean: [
      "That the provider did anything wrong clinically.",
      "That you can never see that provider. Referrals and network rules can sometimes be sorted out.",
      "That surprise-billing protections can’t apply. For emergency care they often do.",
    ],
    askProvider: [
      "Are you in my plan’s network, not just accepting my insurer?",
      "Did you request a referral from my primary care provider?",
      "Is this line CO-242 or PR-242 on your remittance, and are you billing me for it?",
    ],
    askInsurer: [
      "Who is listed as my primary care provider, and since when?",
      "Did my plan need a referral for this visit, and was one on file?",
      "Does the No Surprises Act apply to this claim? How do I appeal if not?",
    ],
    faqs: [
      {
        question: "What is the difference between CO-242 and PR-242?",
        answer:
          "Both mean the care wasn’t from a network or primary care provider. CO generally points the amount at the provider; PR means the plan expects the patient to pay it.",
      },
      {
        question: "Can a referral be added after the visit?",
        answer:
          "Some plans accept a retroactive referral, others don’t. Ask your insurer what your plan allows.",
      },
      {
        question: "Is CO-242 the same as an out-of-network bill?",
        answer:
          "It is the reason the insurer gives for not paying. Whether and how much the provider can bill you depends on the group code, your plan and federal surprise-billing rules.",
      },
    ],
    sources: [S.network, S.balance, S.internalAppeal],
    related: ["denial-code-co-197", "denial-code-co-109", "denial-code-co-204", "out-of-network-and-balance-billing", "no-surprises-act-explained"],
  },
  {
    code: "252",
    group: "CO",
    short: "documentation needed",
    metaTitle: "CO-252 denial code: attachment or records required",
    metaDescription:
      "CO-252 means the payer needs records or an attachment before deciding the claim. What usually gets sent, how resubmission works, and what to ask.",
    answer:
      "CO-252 means the insurer needs an attachment or other documentation, such as medical records, an invoice or a report, before it can decide on the claim or line, so it isn’t paid yet. Under the CO group code it is generally the provider’s job to send the paperwork, not yours to pay the amount.",
    why: [
      "It reads like a rejection, but it is a request for paperwork. Often the claim is paid once the right documents arrive.",
      "It is easily confused with CO-16 (claim lacks information or has a billing error). 16 is about missing or wrong claim data; 252 is about supporting documents the payer wants to see.",
      "Insurers sometimes write to you as well. If you get a questionnaire, for example about an accident or other coverage, that is a different request; answer it, because it can hold the claim up.",
    ],
    reading: [
      "Check the remark code next to 252. Reason 252 has to come with a remark code, and that remark code generally says what document is missing.",
      "Common causes: high-cost or unlisted services that need records, a drug or device that needs an invoice, operative or therapy notes the payer reviews before paying, or an attachment sent but not matched to the claim.",
      "What usually happens next: the provider sends the records and the claim is reprocessed, sometimes as a corrected claim. Filing limits still count, and they vary by plan; for Medicare, claims generally must be filed within 12 months of the date of service.",
    ],
    example: {
      caption: "An invented pair of remittances: first pass held for records, second pass after the records arrived",
      rows: [
        { label: "First pass — CO-252", value: "−$2,400.00", reading: "Records needed; the whole line is adjusted and nothing is paid." },
        { label: "Second pass — CO-45", value: "−$900.00", reading: "After records arrived: above the contracted rate, written off." },
        { label: "Second pass — PR-1", value: "$300.00", reading: "Applied to the patient’s deductible." },
        { label: "Second pass — paid", value: "$1,200.00", reading: "The plan’s payment once it could decide." },
      ],
      takeaway:
        "First pass: $2,400 billed, all held under CO-252, $0 paid. Second pass: $2,400 = $900 write-off + $300 deductible + $1,200 paid. Only the $300 deductible is listed as the patient’s share.",
    },
    notMean: [
      "That the service was refused for good.",
      "That you have to gather your own records, unless the insurer asks you directly.",
      "That the amount is now yours to pay.",
    ],
    askProvider: [
      "Which document did the insurer ask for, and has it been sent?",
      "When do you expect the claim to be reprocessed?",
      "Will you hold my bill while the claim is pending?",
    ],
    askInsurer: [
      "What exactly do you need, and from whom: the provider or me?",
      "Has the documentation arrived and been matched to my claim?",
    ],
    faqs: [
      {
        question: "Is CO-252 a denial?",
        answer:
          "It stops payment until records arrive, so it shows as unpaid, but it is a request for documentation rather than a final no.",
      },
      {
        question: "Do I need to send my medical records?",
        answer:
          "Usually the provider sends them. If the insurer writes to you directly, reply or ask the provider to help.",
      },
      {
        question: "What is the difference between CO-252 and CO-16?",
        answer:
          "CO-16 means the claim itself is missing information or has an error. CO-252 means the payer wants supporting documents, such as records or an invoice.",
      },
    ],
    sources: [S.rarc, S.internalAppeal, S.medicareAppeal],
    related: ["denial-code-co-16", "denial-code-co-29", "denial-code-co-151", "eob-remark-codes", "claim-denied-on-eob"],
  },
  {
    code: "253",
    group: "CO",
    short: "Medicare sequestration cut",
    metaTitle: "CO-253 denial code: Medicare sequestration reduction",
    metaDescription:
      "CO-253 is Medicare’s sequestration cut, not a denial. Why a small amount is taken from every payment, whether it affects your share, and what to ask.",
    answer:
      "CO-253 is not a denial. It is sequestration: a small, across-the-board reduction in Medicare’s payments that federal law requires, so Medicare pays the provider slightly less than its usual share. As a CO adjustment it is generally absorbed by the provider, not passed to you.",
    why: [
      "It appears on claims that were paid, so it can look like something went wrong. It shows up as a small reduction from Medicare’s payment on lines that otherwise processed normally.",
      "The amount is set by law as a small percentage of Medicare’s payment, not by your provider or your plan, and it isn’t about your care.",
      "Because it is listed as an adjustment code, it gets lumped in with denials in searches and billing software. It belongs with the routine adjustments.",
    ],
    reading: [
      "On a Medicare remittance, CO-253 is usually a small amount on each paid line, after the allowed amount and any deductible or coinsurance have been worked out.",
      "It reduces what Medicare pays the provider. Your coinsurance or deductible on that line is worked out separately and listed under PR codes.",
      "Adding it up: on a Medicare remittance the billed amount should equal the CO-45 (or similar) write-off, the PR amounts for deductible and coinsurance, the CO-253 reduction and the amount paid. If those don’t add up, ask the provider’s billing office to walk you through the line, because the gap is not explained by sequestration alone.",
      "What usually happens next: nothing. The provider generally writes it off. If it appears on a payment from a plan that isn’t Original Medicare, ask the plan why.",
    ],
    notMean: [
      "That your claim was denied.",
      "That you owe the reduced amount.",
      "That your provider made a billing error.",
      "That your coverage has changed.",
    ],
    askProvider: [
      "Is the CO-253 amount included anywhere in what you are billing me?",
      "Is my balance only the PR amounts on the remittance?",
    ],
    askInsurer: [
      "Is any amount on this claim, apart from the PR lines, listed as my responsibility?",
      "Why does sequestration show on my plan’s payment, if this isn’t Original Medicare?",
    ],
    faqs: [
      {
        question: "Is CO-253 a denial?",
        answer: "No. It is a small reduction to Medicare’s payment required by federal law, on a claim that was otherwise paid.",
      },
      {
        question: "Can I be billed for CO-253?",
        answer:
          "It is a CO adjustment, which Medicare’s manual says is generally a write-off for the provider. If it appears on your statement, ask the billing office to explain.",
      },
      {
        question: "What is Medicare sequestration?",
        answer:
          "It is an automatic cut to federal spending under federal law that reduces Medicare’s payments to providers by a small percentage set by law.",
      },
      {
        question: "Why is the amount different on every line?",
        answer:
          "The reduction is a share of what Medicare pays on each line, so bigger payments carry bigger CO-253 amounts. Lines where Medicare paid nothing usually show none.",
      },
      {
        question: "Does sequestration change my coinsurance?",
        answer:
          "Your share is worked out separately and shown under PR codes. Check those lines, and ask the provider if the totals don’t match.",
      },
    ],
    sources: [S.pfs, S.medicareCoverage],
    related: ["denial-code-co-45", "denial-code-pr-1", "denial-code-co-97", "medicare-summary-notice-eob", "allowed-amount-on-eob"],
  },
];
