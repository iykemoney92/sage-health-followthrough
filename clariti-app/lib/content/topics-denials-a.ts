import type { DenialInput } from "@/lib/content/topics-denials";

/**
 * Source objects copied (label + url) from DENIAL_SOURCES in topics-denials.ts.
 * Written inline because importing DENIAL_SOURCES would create an import cycle.
 */
const S = {
  rarc: { label: "X12 — Remittance Advice Remark Codes (official list)", url: "https://x12.org/codes/remittance-advice-remark-codes" },
  internalAppeal: { label: "HealthCare.gov — Internal appeals", url: "https://www.healthcare.gov/appeal-insurance-company-decision/internal-appeals/" },
  medicareAppeal: { label: "Medicare.gov — How do I file an appeal?", url: "https://www.medicare.gov/claims-appeals/how-do-i-file-an-appeal" },
  ncci: { label: "CMS — National Correct Coding Initiative (NCCI) edits", url: "https://www.cms.gov/medicare/coding-billing/national-correct-coding-initiative-ncci-edits" },
  cob: { label: "HealthCare.gov — Coordination of benefits", url: "https://www.healthcare.gov/glossary/coordination-of-benefits/" },
  cobMedicare: { label: "CMS — Coordination of benefits and recovery overview", url: "https://www.cms.gov/medicare/coordination-benefits-recovery/overview" },
  deductible: { label: "HealthCare.gov — Deductible", url: "https://www.healthcare.gov/glossary/deductible/" },
  allowed: { label: "HealthCare.gov — Allowed amount", url: "https://www.healthcare.gov/glossary/allowed-amount/" },
  balance: { label: "HealthCare.gov — Balance billing", url: "https://www.healthcare.gov/glossary/balance-billing/" },
  network: { label: "HealthCare.gov — Network", url: "https://www.healthcare.gov/glossary/network/" },
};

export const DENIAL_INPUTS_A: DenialInput[] = [
  // ───────────────────────────── PR-1 ─────────────────────────────
  {
    code: "1",
    group: "PR",
    short: "amount applied to your deductible",
    metaTitle: "PR-1 denial code: your deductible, explained simply",
    metaDescription:
      "PR-1 means the insurer counted this amount toward your deductible. How to check the figure, how it differs from PR-2 and PR-3, and what to ask.",
    answer:
      "PR-1 means the amount on that line was applied to your deductible: the insurer accepted the claim, but under your plan you pay this part before the plan starts paying. Because the group code is PR (patient responsibility), the provider can usually bill you for it. It is not a denial of the care.",
    why: [
      "It is often listed with other denial codes, so a PR-1 line can look like a refusal. It is the opposite: the insurer processed the claim and worked out your share. A $0 “paid” column next to PR-1 just means the whole allowed amount went to your deductible.",
      "People also search “PR 1 2 3 denial code” because the three sit side by side. Reason code 1 is the deductible, 2 is coinsurance (your percentage share) and 3 is the copay (a fixed amount). All three describe cost sharing, not a problem with the claim.",
      "The amount is easy to misjudge: PR-1 applies to the allowed amount, after any CO-45 discount, not to the full price the provider charged.",
    ],
    reading: [
      "Find the PR-1 figure, then look one column over for the allowed amount. The PR-1 amount should be no more than the allowed amount, and the EOB usually shows how much of your yearly deductible is now met.",
      "If PR-1 takes only part of the allowed amount, your deductible was met partway through this claim; the rest is then split between you (often PR-2 or PR-3) and the plan.",
      "What usually happens next: the provider sends a bill for the PR amounts. Compare that bill with the EOB before paying. If the bill is higher than the PR total, ask why. If you think the deductible was already met, ask the insurer to check which claims were counted toward it and in what order.",
    ],
    example: {
      caption: "An invented EOB for a specialist visit early in the plan year, with the deductible not yet met",
      rows: [
        { label: "Billed", value: "$310.00", reading: "The specialist’s full charge." },
        { label: "CO-45", value: "−$95.00", reading: "Above the in-network allowed amount ($215); written off under the provider’s contract." },
        { label: "PR-1", value: "$140.00", reading: "The last $140 of the patient’s deductible." },
        { label: "PR-2", value: "$15.00", reading: "20% coinsurance on the remaining $75 of the allowed amount." },
        { label: "Paid", value: "$60.00", reading: "What the plan paid the specialist." },
      ],
      takeaway: "Billed $310 = $95 contractual write-off + $140 deductible + $15 coinsurance + $60 plan payment. The patient’s share is the PR lines: $140 + $15 = $155.",
    },
    notMean: [
      "That the claim was denied. The insurer processed it and decided the deductible applies.",
      "That you owe the full billed charge. PR-1 is based on the allowed amount.",
      "That the service isn’t covered. Covered services can still go to the deductible.",
      "That preventive care should always show PR-1. Many plans cover certain preventive services before the deductible, so a PR-1 on one is worth a question.",
    ],
    askProvider: [
      "Does the amount you’re billing me match the PR-1 figure on my EOB?",
      "Was this visit billed as preventive or diagnostic?",
      "Can I set up a payment plan for the deductible amount?",
    ],
    askInsurer: [
      "How much of my deductible was met before this claim, and how much is left now?",
      "In what order were my recent claims applied to the deductible?",
      "Should this service have been covered before the deductible under my plan?",
    ],
    faqs: [
      {
        question: "Is PR-1 a denial?",
        answer: "No. PR-1 means the allowed amount (or part of it) went to your deductible. The claim was processed; this is your share under the plan.",
      },
      {
        question: "What do PR-1, PR-2 and PR-3 mean?",
        answer: "Reason code 1 is the deductible, 2 is coinsurance and 3 is the copay. With the PR group code, each is an amount the provider may bill you for.",
      },
      {
        question: "Why does PR-1 show $0 paid by insurance?",
        answer: "If you haven’t met your deductible, the whole allowed amount can go to it, so the plan pays nothing on that line yet.",
      },
      {
        question: "Can PR-1 be higher than the allowed amount?",
        answer: "It shouldn’t be. If it looks that way, ask your insurer to explain the line.",
      },
    ],
    sources: [S.deductible, S.allowed],
    related: ["denial-code-co-45", "denial-code-co-96", "denial-code-co-119", "deductible-copay-coinsurance", "patient-responsibility-on-eob"],
  },

  // ───────────────────────────── CO-45 ─────────────────────────────
  {
    code: "45",
    group: "CO",
    short: "charge above the allowed amount",
    metaTitle: "CO-45 denial code: meaning, who pays, what to do",
    metaDescription:
      "CO-45 is usually the in-network discount, not a refusal. Who generally carries it, how to check the bill against your EOB, and what to ask.",
    answer:
      "CO-45 means the provider charged more than the insurer’s allowed amount for that service, and the difference was taken off. With the CO group code, that difference is generally the provider’s write-off under its contract and is usually not billed to you. It is the most routine line on most EOBs, not a denial of care.",
    why: [
      "It looks alarming because the CO-45 figure can be large, sometimes more than half the charge. That size reflects the gap between a provider’s list price and the rate it agreed with your plan, not something going wrong.",
      "It is listed among “denial codes” because the same list covers every kind of adjustment, but a CO-45 line usually sits on a claim that was paid. People mix it up with CO-97 (bundled service) and CO-96 (not covered), which mean something different.",
    ],
    reading: [
      "Subtract the CO-45 figure from the billed charge and you get the allowed amount. Your share (any PR lines) and the plan’s payment together should add up to that allowed amount.",
      "The usual cause is simply the in-network contract. With an out-of-network provider there may be no contract, and amounts above the allowed amount can be handled differently, so the group code and the provider’s network status both matter.",
      "What usually happens next: nothing, on the CO-45 line itself. Check that the provider’s bill to you matches the PR amounts. If the bill includes the CO-45 amount, ask the billing office to look at the EOB again before you pay.",
    ],
    example: {
      caption: "An invented EOB line for an outpatient MRI at an in-network imaging centre",
      rows: [
        { label: "Billed", value: "$1,800.00", reading: "The imaging centre’s list price." },
        { label: "Allowed", value: "$640.00", reading: "The rate in the centre’s contract with the plan." },
        { label: "CO-45", value: "−$1,160.00", reading: "Billed minus allowed; the centre’s contractual write-off." },
        { label: "PR-2", value: "$128.00", reading: "The patient’s 20% coinsurance on the allowed amount." },
        { label: "Paid", value: "$512.00", reading: "What the plan paid the centre." },
      ],
      takeaway: "Billed $1,800 = $1,160 write-off + $128 coinsurance + $512 plan payment. Allowed $640 = $128 + $512. Only the $128 PR line is expected to reach the patient.",
    },
    notMean: [
      "That your claim was denied. CO-45 normally appears on paid claims.",
      "That the provider overcharged you. It reflects the contracted rate, not an error.",
      "That you owe the CO-45 amount. Generally it is the provider’s write-off; check your bill against the EOB.",
      "That you owe nothing on the visit. Other lines, such as PR-1, PR-2 or PR-3, can still be yours.",
    ],
    askProvider: [
      "Does my bill include the CO-45 amount from the EOB, and if so, why?",
      "Were you in network with my plan on the date of service?",
      "Can you send an itemised bill that shows the insurance adjustment?",
    ],
    askInsurer: [
      "What was the allowed amount for this service, and was it priced as in network?",
      "Which lines on this claim are my responsibility?",
    ],
    faqs: [
      {
        question: "Is CO-45 a denial?",
        answer: "Usually not. It means the charge was above the allowed amount and was reduced to it; the rest of the claim is often paid.",
      },
      {
        question: "Can I be billed for CO-45?",
        answer: "Under the CO group code the amount is generally a write-off for the provider and not billed to the patient. If it shows up on your bill, ask the billing office and your insurer about it.",
      },
      {
        question: "What is the difference between CO-45 and PR-45?",
        answer: "The reason is the same, but PR points the amount at the patient. That can happen when there is no contract limiting what the provider can charge, so ask your insurer how the line was priced.",
      },
    ],
    sources: [S.allowed, S.balance, S.network],
    related: ["denial-code-pr-1", "denial-code-co-97", "denial-code-co-96", "allowed-amount-on-eob", "out-of-network-and-balance-billing"],
  },

  // ───────────────────────────── CO-97 ─────────────────────────────
  {
    code: "97",
    group: "CO",
    short: "service bundled into another payment",
    metaTitle: "CO-97 denial code: bundled service, in plain English",
    metaDescription:
      "CO-97 means the insurer folded this service into another one it already paid. When that’s normal, when it’s a coding issue, and what to ask.",
    answer:
      "CO-97 means the insurer considers this service part of another service on the claim (or an earlier one) that it has already paid, so it pays nothing extra for it. With the CO group code, the amount is generally the provider’s write-off and usually not billed to you. It is often called a “bundling” denial.",
    why: [
      "A line with $0 paid looks like a denial of real care. But CO-97 doesn’t say the service wasn’t done or wasn’t needed; it says the payment for it is counted inside another service’s payment.",
      "It is easy to confuse with CO-234 (not paid separately) and CO-236 (a combination that isn’t compatible under coding edits). They overlap, but the wording and the fix can differ. People also search “PI 97”: the reason is the same, with a payer-initiated group code instead of CO.",
    ],
    reading: [
      "Look for the other line the insurer means. It is usually on the same claim and date of service, often the main visit or procedure, and it should show a payment.",
      "Common causes: a supply, test or small procedure that payment rules treat as part of a bigger one; a visit billed on the same day as a procedure without showing it was a separate service; or a service done within the follow-up period of an earlier procedure. Medicare’s bundling rules come partly from the National Correct Coding Initiative (NCCI) edits.",
      "What usually happens next: if the provider agrees the services were bundled, it writes the line off. If the services were truly separate, the provider may send a corrected claim, sometimes with a modifier and notes, or appeal. Time limits for corrected claims and appeals vary by plan.",
    ],
    example: {
      caption: "An invented two-line EOB for an in-office procedure where a supply tray was billed separately",
      rows: [
        { label: "Line 1 billed", value: "$420.00", reading: "The procedure; allowed amount $250." },
        { label: "Line 1 CO-45", value: "−$170.00", reading: "Contractual write-off down to the allowed amount." },
        { label: "Line 1 PR-3", value: "$40.00", reading: "The patient’s copay; the plan paid the other $210." },
        { label: "Line 2 CO-97", value: "−$65.00", reading: "The $65 supply tray, counted as part of the Line 1 payment." },
      ],
      takeaway: "Total billed $485 = $170 write-off + $65 bundled write-off + $40 copay + $210 plan payment. The tray’s $65 is folded into Line 1; the patient’s share is the $40 copay.",
    },
    notMean: [
      "That the service was refused or not covered. It was counted as part of another paid service.",
      "That the provider did something improper. Bundling is a payment rule, and billing systems often send every item separately.",
      "That you owe the bundled amount. Under CO it is generally a provider write-off; ask if it appears on your bill.",
    ],
    askProvider: [
      "Which service on my claim was this one bundled into?",
      "Do you agree it was bundled, or was it a separate service you plan to correct and resubmit?",
      "Is the CO-97 amount on the bill you’ve sent me?",
    ],
    askInsurer: [
      "Which paid service is this line included in?",
      "Is a corrected claim or an appeal the right route if the services were separate?",
      "How long does the provider have to send a corrected claim under my plan?",
    ],
    faqs: [
      {
        question: "Can I be billed for CO-97?",
        answer: "Under the CO group code it is generally a contractual write-off and not billed to the patient. If you see it on a bill, ask the provider and your insurer before paying.",
      },
      {
        question: "What does PI-97 mean?",
        answer: "The same reason, bundled into another service, under the payer-initiated reductions group code. It still isn’t written as the patient’s share.",
      },
      {
        question: "What is the difference between CO-97 and CO-234?",
        answer: "Both mean no separate payment. CO-97 says the benefit is included in another service already adjudicated; CO-234 simply says the procedure is not paid separately.",
      },
      {
        question: "Can a CO-97 denial be overturned?",
        answer: "Sometimes. If the services were genuinely separate, the provider can send a corrected claim or appeal with records showing that.",
      },
    ],
    sources: [S.ncci, S.internalAppeal],
    related: ["denial-code-co-234", "denial-code-co-236", "denial-code-co-45", "denial-code-co-4", "cpt-code-on-medical-bill"],
  },

  // ───────────────────────────── CO-16 ─────────────────────────────
  {
    code: "16",
    group: "CO",
    short: "missing or wrong claim information",
    metaTitle: "CO-16 denial code: missing info and how it gets fixed",
    metaDescription:
      "CO-16 means the claim was sent back for missing or wrong details. How the remark code tells you what’s missing, who fixes it and what to ask.",
    answer:
      "CO-16 means the claim was missing information or had a billing error, so the insurer couldn’t process it as sent. It always comes with a remark code that says what was missing. With the CO group code, the amount is generally not billed to you while the provider corrects and resubmits the claim.",
    why: [
      "On an EOB it can look like a final “no”. In most cases it is closer to “send it again, properly”: the insurer hasn’t decided whether the care is covered, because it couldn’t read the claim.",
      "CO-16 on its own says very little. The detail is in the remark code next to it, and without that the line is hard to act on. It is also easy to confuse with CO-252, where the claim itself was fine but an attachment or record was needed.",
    ],
    reading: [
      "Find the remark code beside the CO-16 line, then look it up on the EOB key or on the X12 remark code list. Two that often appear with it: M76, “Missing/incomplete/invalid diagnosis or condition.”, and M51, “Missing/incomplete/invalid procedure code(s).”",
      "Medicare remittances may add MA130, which says the claim is unprocessable, gives no appeal rights, and asks for a new claim with complete, correct information. That is why the usual fix for CO-16 is a corrected claim, not an appeal.",
      "Common causes: a missing or invalid diagnosis code, a patient ID or date of birth that doesn’t match the insurer’s records, a missing provider number, or wrong dates. Sometimes the missing detail is yours, such as an updated insurance card or other-insurance questionnaire.",
      "What usually happens next: the provider fixes the claim and sends it again. Filing deadlines vary by plan (Medicare generally requires claims within 12 months of the date of service), so a CO-16 is worth chasing early.",
    ],
    notMean: [
      "That your care isn’t covered. The insurer hasn’t got that far.",
      "That the claim is closed for good. It can usually be corrected and resubmitted.",
      "That you made the mistake. Most causes are on the claim form, though some need your details.",
      "That you should pay the full charge now. Ask the provider about the claim’s status first.",
    ],
    askProvider: [
      "What does the remark code with CO-16 say is missing?",
      "Is the fix something you need from me, such as my member ID, date of birth or other insurance details?",
      "When will you resubmit the corrected claim, and will you hold my bill until it’s processed?",
    ],
    askInsurer: [
      "What exact information was missing or invalid on this claim?",
      "Do you need anything from me directly, such as a coordination-of-benefits form?",
      "Has a corrected claim been received yet?",
    ],
    faqs: [
      {
        question: "Is CO-16 a denial?",
        answer: "It is a rejection for missing or invalid information rather than a coverage decision. The provider can usually correct the claim and send it again.",
      },
      {
        question: "Does CO-16 always have a remark code?",
        answer: "It should. X12’s usage note for code 16 requires at least one remark code to say what is missing. If yours has none, ask the insurer.",
      },
      {
        question: "Should I appeal a CO-16?",
        answer: "Usually the fix is a corrected claim from the provider, not an appeal. Ask your insurer which route applies to your claim.",
      },
    ],
    sources: [S.rarc, S.medicareAppeal],
    related: ["denial-code-co-252", "denial-code-co-11", "denial-code-co-29", "denial-code-co-22", "eob-remark-codes"],
  },

  // ───────────────────────────── CO-18 ─────────────────────────────
  {
    code: "18",
    group: "CO",
    short: "duplicate claim or service",
    metaTitle: "CO-18 denial code (OA-18): duplicate claim explained",
    metaDescription:
      "CO-18 or OA-18 means the insurer saw this claim before. How to find the original, when a “duplicate” was really a second service, and what to ask.",
    answer:
      "Reason code 18 means the insurer thinks this claim or service is an exact copy of one it has already received. It usually appears as OA-18; X12 says to use code 18 with group OA except where state workers’ compensation rules require CO, though people search for “CO-18” either way. Generally no amount is shifted to you; the original claim is the one that counts.",
    why: [
      "Duplicates are often created by the billing process: a claim resent because a payment seemed slow, sent both electronically and on paper, or resubmitted when it should have been sent as a correction. The second copy gets code 18 while the first is still being processed or has been paid.",
      "The confusing case is a real second service: two visits on the same day, or the same test done twice. If the claim doesn’t show they were separate, the second can look like an exact duplicate.",
    ],
    reading: [
      "Look for the original. Search your EOBs for the same provider, date of service and amount; you will often find a matching claim that was paid or is pending. The duplicate line normally shows the full charge adjusted and $0 paid.",
      "If you find the original paid, the code 18 line usually needs no action. If you can’t find an original, ask the insurer which claim it matched, because a duplicate flag on a claim that was never paid leaves the service unpaid.",
      "What usually happens next: for a real duplicate, nothing. For a second service, the provider sends a corrected claim showing it was separate (for example, different times, or a modifier), or asks the insurer for a review. For a correction to an earlier claim, the provider should send it as a corrected or replacement claim rather than a new one.",
    ],
    example: {
      caption: "An invented pair of EOB entries for one clinic visit sent twice",
      rows: [
        { label: "Claim 1 billed", value: "$180.00", reading: "Visit on 3 March, first submission." },
        { label: "Claim 1 result", value: "$112.00 paid", reading: "After a $48 CO-45 write-off and the patient’s $20 PR-3 copay." },
        { label: "Claim 2 billed", value: "$180.00", reading: "The same visit, sent again a month later." },
        { label: "Claim 2 OA-18", value: "−$180.00", reading: "Adjusted in full as a duplicate; $0 paid." },
      ],
      takeaway: "The visit was processed once: $180 = $48 write-off + $20 copay + $112 plan payment. The second $180 is the duplicate copy, adjusted to $0; it doesn’t add a second share for the visit.",
    },
    notMean: [
      "That you were billed twice. It usually means the claim was sent twice.",
      "That the service wasn’t paid. The original claim may already be paid.",
      "That a second, genuinely separate service can never be paid. The provider can show it was separate.",
    ],
    askProvider: [
      "Was this claim sent more than once, and which one was paid?",
      "Was this a separate service on the same day? If so, will you send a corrected claim?",
      "Does my balance reflect only one copy of this visit?",
    ],
    askInsurer: [
      "Which earlier claim did this one duplicate, and what happened to it?",
      "If the original wasn’t paid, what does the provider need to send?",
    ],
    faqs: [
      {
        question: "What is the difference between CO-18 and OA-18?",
        answer: "The reason is the same, an exact duplicate. X12 says to use it with group OA, except where state workers’ compensation rules require CO, so OA-18 is the usual form on most claims.",
      },
      {
        question: "Do I owe anything for a duplicate claim denial?",
        answer: "Code 18 normally doesn’t shift an amount to you; what you owe comes from the original claim’s lines. Check your bill against that original EOB and ask the provider about anything that doesn’t match.",
      },
      {
        question: "How does a provider fix a CO-18?",
        answer: "If it was a true duplicate, nothing needs fixing. If it was a separate service or a correction, the provider sends a corrected claim that shows that.",
      },
    ],
    sources: [S.internalAppeal],
    related: ["denial-code-co-16", "denial-code-co-97", "denial-code-co-151", "claim-denied-on-eob", "how-to-read-an-eob"],
  },

  // ───────────────────────────── CO-22 ─────────────────────────────
  {
    code: "22",
    group: "CO",
    short: "another plan may pay first",
    metaTitle: "CO-22 denial code: other insurance and how COB is fixed",
    metaDescription:
      "CO-22 means your insurer thinks another plan should pay first. How to update coordination of benefits, who sends the claim on, and what to ask.",
    answer:
      "CO-22 means the insurer thinks another plan may be responsible for paying first, under coordination of benefits, so it hasn’t paid this claim. With the CO group code the amount is generally not billed to you at this stage. The usual fix is to confirm which plan is primary, update the insurer’s records, and have the claim sent to the right plan first.",
    why: [
      "It often appears when you have no other insurance, or no longer do. Insurers keep other-coverage records that can be out of date: an old employer plan, a spouse’s plan that ended, or a child still listed on a parent’s plan.",
      "It reads like a coverage denial but isn’t a decision about your care. It is a question of order: who pays first and who pays second. It is easy to mix up with CO-109, where the insurer says it is the wrong payer altogether.",
    ],
    reading: [
      "Check whether you actually have more than one plan. If you do, the primary plan should get the claim first, and its EOB is then sent to the secondary plan. A remark code may say what the secondary plan needs, such as MA04, “Secondary payment cannot be considered without the identity of or payment information from the primary payer.”, or N4, “Missing/Incomplete/Invalid prior Insurance Carrier(s) EOB.”",
      "If you have only one plan, the insurer’s record is probably wrong. Insurers often ask members to complete a coordination-of-benefits questionnaire; once it is updated, the provider can resubmit.",
      "With Medicare, the order between Medicare and other coverage (such as an employer plan or liability insurance) is handled through Medicare’s coordination of benefits process. Filing limits for the resubmitted claim vary by plan; Medicare generally requires claims within 12 months of the date of service, so update records promptly.",
    ],
    example: {
      caption: "An invented EOB for an emergency visit where the plan’s records show a second policy that has ended",
      rows: [
        { label: "Billed", value: "$950.00", reading: "The emergency department charge." },
        { label: "CO-22", value: "−$950.00", reading: "Held back: the plan’s records list another policy that should pay first." },
        { label: "Paid", value: "$0.00", reading: "Nothing paid until the order of payment is settled." },
        { label: "Your share shown", value: "$0.00", reading: "No patient amount assigned yet." },
      ],
      takeaway: "$950 billed = $950 adjusted under CO-22 + $0 paid. Nothing has been worked out yet; once the old policy is removed from the plan’s records and the claim is resubmitted, it is processed as usual.",
    },
    notMean: [
      "That your plan won’t cover the care. It hasn’t decided that yet.",
      "That you must have another insurance policy. The record may be outdated.",
      "That you should pay the whole charge yourself now. Ask the provider to hold the bill while coverage is sorted out.",
      "That nothing will happen if you ignore it. The claim usually stays unpaid until the records are fixed.",
    ],
    askProvider: [
      "Which insurance did you bill first, and do you have my current cards for every plan?",
      "Will you resubmit once my insurer updates its records, and hold my bill until then?",
    ],
    askInsurer: [
      "Which other coverage do your records show for me, and from what dates?",
      "How do I update my coordination-of-benefits information, and is there a form?",
      "Once it’s updated, should the provider resubmit, or will you reprocess the claim?",
    ],
    faqs: [
      {
        question: "Is CO-22 a denial?",
        answer: "It is a payment held back because the insurer thinks another plan pays first. It isn’t a decision that the care isn’t covered.",
      },
      {
        question: "How do I fix a CO-22 if I only have one insurance?",
        answer: "Call your insurer, tell it you have no other coverage, and complete any coordination-of-benefits form it asks for. Then ask the provider to resubmit the claim.",
      },
      {
        question: "What is the difference between CO-22 and CO-109?",
        answer: "CO-22 says another payer may need to pay first. CO-109 says this payer doesn’t cover the claim at all and it must go to a different payer.",
      },
    ],
    sources: [S.cob, S.cobMedicare, S.rarc],
    related: ["denial-code-co-109", "denial-code-co-16", "denial-code-co-27", "denial-code-co-29", "medicare-summary-notice-eob"],
  },
];
