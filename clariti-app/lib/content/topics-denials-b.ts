import type { DenialInput } from "@/lib/content/topics-denials";

/**
 * Denial-code pages, batch B (11 Dec 2026): CO-4, CO-11, CO-27, CO-29, CO-50, CO-96.
 * Source objects are written inline (copied from DENIAL_SOURCES) to avoid an import
 * cycle with topics-denials.ts. RARC wording quoted below (N115, N130, N425, N519)
 * was copied word for word from the X12 RARC list on 11 Dec 2026. The ABN source was
 * fetched (HTTP 200) on 11 Dec 2026.
 */

const S = {
  rarc: { label: "X12 — Remittance Advice Remark Codes (official list)", url: "https://x12.org/codes/remittance-advice-remark-codes" },
  internalAppeal: { label: "HealthCare.gov — Internal appeals", url: "https://www.healthcare.gov/appeal-insurance-company-decision/internal-appeals/" },
  medicareAppeal: { label: "Medicare.gov — How do I file an appeal?", url: "https://www.medicare.gov/claims-appeals/how-do-i-file-an-appeal" },
  ncci: { label: "CMS — National Correct Coding Initiative (NCCI) edits", url: "https://www.cms.gov/medicare/coding-billing/national-correct-coding-initiative-ncci-edits" },
  necessary: { label: "HealthCare.gov — Medically necessary", url: "https://www.healthcare.gov/glossary/medically-necessary/" },
  lcd: { label: "CMS — Local coverage determinations", url: "https://www.cms.gov/medicare/coverage/determination-process/local" },
  medicareCoverage: { label: "Medicare.gov — What Medicare covers", url: "https://www.medicare.gov/coverage" },
  abn: { label: "CMS.gov — Advance Beneficiary Notice of Non-coverage (ABN)", url: "https://www.cms.gov/medicare/medicare-general-information/bni/abn" },
};

export const DENIAL_INPUTS_B: DenialInput[] = [
  // ───────────────────────────── CO-4 ─────────────────────────────
  {
    code: "4",
    group: "CO",
    short: "modifier doesn’t fit the code",
    metaTitle: "CO-4 denial code: when the modifier doesn’t fit",
    metaDescription:
      "CO-4 means a modifier on the claim clashes with the procedure code. Who usually carries it, how the provider fixes it, and what to ask before paying.",
    answer:
      "CO-4 means the insurer rejected a line because a modifier — the two-character add-on after a procedure code, such as LT, 26 or 25 — doesn’t make sense with that code. It is a coding problem, so under the CO group the amount is generally the provider’s to correct and resubmit, not a charge passed to you.",
    why: [
      "Modifiers are almost invisible on patient paperwork. Your EOB may show only the procedure code, or a short description, so a denial about “the modifier” can look like a denial of the whole visit or test.",
      "It is also easy to confuse with CO-97 or CO-236, which are about two services billed together. CO-4 is narrower: the problem is the add-on attached to one code, not whether two services can be paid on the same day.",
    ],
    reading: [
      "Find the line with CO-4 and look at the procedure code next to it; if your document shows modifiers they sit after the code, often after a hyphen. Common causes are a side-of-body modifier on a service that has no sides, a professional-or-technical split modifier on a code that can’t be split, a modifier that was left off or typed wrong, or a modifier the payer doesn’t accept on that code.",
      "A remark code may add detail. One pairing billers see is N519, which X12 words as “Invalid combination of HCPCS modifiers.” The fix is usually a corrected claim with the right modifier, not an appeal — though some payers treat it as a new claim, so filing limits (which vary by plan) still apply.",
    ],
    example: {
      caption: "An invented remittance extract for an X-ray split between a hospital and a radiologist",
      rows: [
        { label: "Billed (professional read)", value: "$140.00", reading: "The radiologist billed for reading the image, with a modifier the payer didn’t accept on that code." },
        { label: "CO-4", value: "−$140.00", reading: "Whole line denied for the modifier mismatch; CO points it at the provider." },
        { label: "Paid", value: "$0.00", reading: "Nothing paid yet on this line." },
        { label: "Patient responsibility", value: "$0.00", reading: "No amount moved to the patient’s share." },
      ],
      takeaway: "Billed $140 = $140 CO-4 adjustment + $0 paid + $0 patient share. Once a corrected claim is processed, a new EOB will show the real split.",
    },
    notMean: [
      "That the scan, visit or procedure itself was refused as unnecessary — that would usually be a different reason code, such as 50.",
      "That you did anything wrong. Modifiers are added by the provider’s coders.",
      "That the claim is closed for good. Corrected claims are the normal next step.",
    ],
    askProvider: [
      "Which modifier triggered CO-4, and will you send a corrected claim?",
      "Will you hold my account from collections until the corrected claim is processed?",
      "Is the amount on my statement from this line, or from another line on the same visit?",
    ],
    askInsurer: [
      "Is there a remark code with this CO-4, and what does it say?",
      "Has a corrected claim been received for this date of service yet?",
      "Is any part of this line listed as my responsibility?",
    ],
    faqs: [
      {
        question: "Is CO-4 a denial?",
        answer:
          "Yes, for that line: the insurer didn’t pay it because the modifier and procedure code don’t fit together. It is usually fixed with a corrected claim rather than an appeal.",
      },
      {
        question: "Can I be billed for a CO-4 denial?",
        answer:
          "CO adjustments are generally not billed to the patient. If a CO-4 amount shows up on your statement, ask the billing office to explain it before you pay.",
      },
      {
        question: "What is a modifier on a medical claim?",
        answer:
          "A two-character code added after a procedure code to give more detail, such as which side of the body, or that only the professional part of a test was billed.",
      },
    ],
    sources: [S.rarc, S.ncci],
    related: ["denial-code-co-11", "denial-code-co-16", "denial-code-co-236", "cpt-code-on-medical-bill", "eob-remark-codes"],
  },

  // ───────────────────────────── CO-11 ────────────────────────────
  {
    code: "11",
    group: "CO",
    short: "diagnosis doesn’t match the service",
    metaTitle: "CO-11 meaning: diagnosis doesn’t match the procedure",
    metaDescription:
      "CO-11 says the diagnosis code on the claim doesn’t support the service billed. Why it happens, who usually fixes it and the exact questions to ask.",
    answer:
      "CO-11 means the insurer found that the diagnosis code on the claim doesn’t fit the procedure that was billed — the “why” and the “what” don’t match. With the CO group code, the amount is generally the provider’s to sort out, often by correcting the diagnosis code and resubmitting.",
    why: [
      "It sounds like a medical judgement about you, but it is usually a coding mismatch. A wrong, incomplete or out-of-order ICD-10 code can trigger it even when the care was entirely appropriate.",
      "People also mix it up with CO-50 (not medically necessary) and CO-167 (diagnosis not covered). CO-11 says the two codes don’t go together; CO-50 says the payer doesn’t consider the care necessary; CO-167 says the diagnosis itself isn’t covered by the plan.",
    ],
    reading: [
      "Compare the diagnosis code on the claim or itemized bill with the reason you were seen. Typical causes: a typo in the ICD-10 code, a symptom code picked from the wrong visit, the main diagnosis listed against the wrong line, a code for one body area on a test of another, or an age- or sex-specific code that doesn’t fit the patient record.",
      "If the provider’s notes support the service, the usual fix is a corrected claim with the right diagnosis linked to each line. Ask the provider to check the codes against your chart rather than accepting a balance moved to you. If the codes are right and the payer still refuses, the next step is an appeal, and appeal windows vary by plan.",
      "A coding mismatch can also affect your medical record, so it is worth knowing which diagnosis code was used.",
    ],
    notMean: [
      "That your doctor thinks you don’t have the condition.",
      "That the insurer reviewed your medical records — a CO-11 can come from an automated code check without anyone reading them.",
      "That you must supply a new diagnosis. Coding is the provider’s job; you can only point out what you were treated for.",
    ],
    askProvider: [
      "Which diagnosis code was linked to this line, and does it match my visit notes?",
      "Can you send a corrected claim with the diagnosis that fits the service?",
      "Was the same wrong code used on my other claims or my record?",
    ],
    askInsurer: [
      "Which diagnosis and procedure codes did the CO-11 edit compare?",
      "If a corrected claim is sent, will it be reprocessed or treated as new?",
      "If I appeal, what is the deadline for my plan?",
    ],
    faqs: [
      {
        question: "What does CO-11 mean on an EOB?",
        answer:
          "That the diagnosis code billed with a service doesn’t support that service, so the insurer didn’t pay the line. It is usually a coding issue for the provider to correct.",
      },
      {
        question: "What is the difference between CO-11 and CO-50?",
        answer:
          "CO-11 means the diagnosis and procedure codes don’t match. CO-50 means the payer decided the service wasn’t medically necessary. A corrected code can fix CO-11; CO-50 usually needs records or an appeal.",
      },
      {
        question: "Can I be billed for CO-11?",
        answer:
          "Under CO, the amount is generally a provider write-off or correction, not a patient bill. If it appears on your statement, ask the billing office which code was used and whether a corrected claim was sent.",
      },
    ],
    sources: [S.internalAppeal],
    related: ["denial-code-co-50", "denial-code-co-167", "denial-code-co-4", "icd-10-code-on-medical-bill", "claim-denied-on-eob"],
  },

  // ───────────────────────────── CO-27 ────────────────────────────
  {
    code: "27",
    group: "CO",
    short: "care after coverage ended",
    metaTitle: "CO-27 explained: a claim dated after coverage ended",
    metaDescription:
      "CO-27 means the insurer shows your coverage ended before the date of service. What to check, which records help, and how it usually gets resolved.",
    answer:
      "CO-27 means the insurer’s records show your coverage had already ended on the date you got care, so it didn’t pay. With CO the adjustment is generally not billed to you by that payer, but the provider will usually look for another payer — a new plan, or you — so the real question is which coverage was active that day.",
    why: [
      "People often don’t know their coverage ended. A job change, a missed premium, aging off a parent’s plan, or a cancellation processed later and dated back can all leave a gap you only find out about from this code.",
      "It is easy to confuse with CO-109 (send the claim to another payer) and CO-22 (another payer may be primary). CO-27 says this plan had ended; it doesn’t say who covers you now.",
    ],
    reading: [
      "Check the date of service against the coverage dates on your insurance card, enrollment letters or employer benefits portal. Then check whether the insurer has the right end date: a termination entered late, or backdated, is a common reason for a CO-27 on care you thought was covered.",
      "If you had new coverage that day, give the provider the new insurance details so they can bill it; filing limits vary by plan, so do this promptly. If the end date is wrong, ask the insurer or employer to correct the eligibility record — once fixed, the provider can resubmit. Some plans hold claims during a grace period for late premiums and deny them if the premium isn’t paid, so ask whether that applied.",
    ],
    notMean: [
      "That the service wasn’t covered under your benefits — eligibility, not the benefit, is the issue.",
      "That you have no insurance at all now.",
      "That nothing can be done. Wrong end dates and missing new-plan details are often fixable.",
    ],
    askProvider: [
      "Which insurance did you bill, and what date of service do you have?",
      "Can you rebill to my new plan once I give you the details?",
      "Will you pause the account while my eligibility dates are being corrected?",
    ],
    askInsurer: [
      "What end date do you have for my coverage, and why did it end?",
      "If the end date is wrong, how do I get it corrected and the claim reprocessed?",
      "Was there a premium grace period, and were any claims held during it?",
    ],
    faqs: [
      {
        question: "Is CO-27 a denial?",
        answer:
          "Yes. The insurer didn’t pay because it shows coverage ended before the service date. If you had other coverage that day, the provider can usually bill that plan instead.",
      },
      {
        question: "Can I be billed after a CO-27 denial?",
        answer:
          "This insurer’s CO adjustment is generally not billed to you, but the provider can look to another payer or to you for the service itself. Ask the provider and your new plan which coverage applies.",
      },
      {
        question: "What if my employer ended my coverage late?",
        answer:
          "Ask your employer’s benefits team and the insurer to confirm the official end date in writing. If it changes, ask the provider to resubmit the claim.",
      },
      {
        question: "What is the difference between CO-27 and CO-109?",
        answer:
          "CO-27 means this plan had ended by the date of service. CO-109 means the service belongs to a different payer or contractor.",
      },
    ],
    sources: [S.internalAppeal],
    related: ["denial-code-co-109", "denial-code-co-22", "denial-code-co-29", "how-to-dispute-a-medical-bill", "claim-denied-on-eob"],
  },

  // ───────────────────────────── CO-29 ────────────────────────────
  {
    code: "29",
    group: "CO",
    short: "filed too late",
    metaTitle: "CO-29 timely filing denial: who pays and what to ask",
    metaDescription:
      "CO-29 means the claim reached the insurer after the filing deadline. Who generally absorbs it, what proof can reopen it, and what to ask the provider.",
    answer:
      "CO-29 means the claim arrived after the insurer’s deadline for filing it, so it wasn’t paid. With the CO group code, a late-filing adjustment is generally treated as the provider’s write-off rather than something passed to the patient, especially when the provider is in network.",
    why: [
      "The bill can arrive long after the visit, so it looks as if you are being charged for an old debt the insurer refused. In fact the reason is about timing on the provider’s side, not about your care or your benefits.",
      "It is easy to mix up with CO-27 (coverage had ended). CO-29 doesn’t question whether you were covered — only when the claim was sent.",
    ],
    reading: [
      "Filing limits vary by plan and contract; the one general rule worth knowing is that Medicare generally requires claims to be filed within 12 months of the date of service. Common causes of CO-29: the provider had the wrong insurance on file and billed the right plan too late, a claim was rejected for a paperwork error and not resent in time, or a secondary claim waited on a slow primary payer.",
      "If the provider can show the claim was sent on time — for example a clearinghouse acceptance report or an earlier rejection notice — the payer may reprocess it. If the delay happened because you gave old insurance details, ask the provider how that is handled; the answer depends on their contract and the plan’s rules.",
    ],
    example: {
      caption: "An invented EOB extract for a physical therapy visit billed months late",
      rows: [
        { label: "Date of service", value: "Feb 3", reading: "The visit date the filing clock starts from." },
        { label: "Claim received", value: "Apr 22, a year later", reading: "Past this invented plan’s filing window." },
        { label: "Billed", value: "$185.00", reading: "The therapy clinic’s charge for the visit." },
        { label: "CO-29", value: "−$185.00", reading: "Whole line adjusted for late filing; CO points it at the provider." },
        { label: "You owe", value: "$0.00", reading: "Nothing is listed as patient responsibility on this EOB." },
      ],
      takeaway: "Billed $185 = $185 CO-29 adjustment + $0 paid + $0 patient share. If the clinic proves timely filing, a reprocessed claim would show a new split.",
    },
    notMean: [
      "That you filed late. Providers normally file claims, not patients.",
      "That the care wasn’t covered under your plan.",
      "That an appeal can never help — proof of timely submission sometimes gets a claim reprocessed.",
    ],
    askProvider: [
      "When did you first send this claim, and do you have proof it was accepted?",
      "Did you have my current insurance on file at the time of the visit?",
      "Why does my statement show a balance for a line the insurer marked CO-29?",
    ],
    askInsurer: [
      "What is the filing limit for this claim under my plan?",
      "On what date did you first receive a claim for this service?",
      "Will you reconsider if the provider sends proof of timely filing?",
    ],
    faqs: [
      {
        question: "Can I be billed for CO-29?",
        answer:
          "A CO-29 amount is generally the provider’s write-off, not a patient charge. If you are billed for it, ask the provider to explain why before you pay.",
      },
      {
        question: "What is the timely filing limit for Medicare?",
        answer:
          "Medicare generally requires claims to be filed within 12 months of the date of service. Other insurers set their own limits, which vary by plan and contract.",
      },
      {
        question: "Can a CO-29 denial be appealed?",
        answer:
          "Yes, usually with proof the claim was sent on time, such as an electronic acceptance report. Without it, ask the insurer whether any exception applies to your case.",
      },
    ],
    sources: [S.internalAppeal, S.medicareAppeal],
    related: ["denial-code-co-27", "denial-code-co-16", "denial-code-co-22", "how-to-dispute-a-medical-bill", "patient-responsibility-on-eob"],
  },

  // ───────────────────────────── CO-50 ────────────────────────────
  {
    code: "50",
    group: "CO",
    short: "not medically necessary",
    metaTitle: "CO-50 vs PR-50: medical necessity denials explained",
    metaDescription:
      "CO-50 means the payer judged the service not medically necessary. How it differs from PR-50, where an ABN fits in, and what to ask before you pay.",
    answer:
      "CO-50 means the insurer decided the service wasn’t medically necessary under its rules, so it didn’t pay. With the CO group code the amount is generally the provider’s to absorb or appeal; when the same reason comes as PR-50, the amount is marked as one the patient may be billed for.",
    why: [
      "“Not medically necessary” sounds like a verdict that you didn’t need the care. It is a payment decision measured against the payer’s coverage rules — for Medicare, often a local or national coverage determination — and doctors and payers can disagree.",
      "The group code changes everything about who is asked to pay, yet the reason wording is identical. That is why CO-50 and PR-50 are so often confused.",
    ],
    reading: [
      "Look for a remark code next to CO-50. On Medicare remittances, N115 may appear, which begins: “This decision was based on a Local Coverage Determination (LCD).” That tells you which policy to read for the diagnoses and documentation it expects.",
      "For Medicare, the Advance Beneficiary Notice (ABN) matters. CMS says an ABN is used where Medicare payment is expected to be denied, and that it “is issued in order to transfer potential financial liability to the Medicare beneficiary in certain instances.” So whether you signed one before the service is a key question when you see CO-50 or PR-50 on a Medicare claim.",
      "Common causes: a diagnosis that the payer’s policy doesn’t list for that test, a frequency above the policy limit, or missing notes showing why the care was needed. The usual routes are a corrected claim if a code was wrong, or an appeal with records and a letter from the doctor; appeal deadlines vary by plan.",
    ],
    example: {
      caption: "An invented Medicare-style remittance for a vitamin D test and an office visit",
      rows: [
        { label: "Office visit billed", value: "$160.00", reading: "Allowed $95, paid $76; the other $65 is a CO-45 contractual adjustment and $19 is PR-2 coinsurance." },
        { label: "Lab test billed", value: "$70.00", reading: "Lab line under review." },
        { label: "CO-50 (lab)", value: "−$70.00", reading: "Not medically necessary for the diagnosis given; CO points it at the provider." },
        { label: "Patient total", value: "$19.00", reading: "Only the visit coinsurance is listed as the patient’s share." },
      ],
      takeaway: "Billed $230 = visit ($65 CO-45 + $76 paid + $19 PR-2) + lab ($70 CO-50). The patient’s listed share is $19.",
    },
    notMean: [
      "That your doctor was wrong to order the care.",
      "That it can’t be appealed — medical necessity denials often turn on records the payer hadn’t seen.",
      "That CO-50 and PR-50 mean the same thing for your bill.",
    ],
    askProvider: [
      "Did I sign an ABN or a similar waiver for this service, and can I have a copy?",
      "Which diagnosis was sent, and does it match the payer’s coverage policy?",
      "Will you appeal with my records, and how will you bill me in the meantime?",
    ],
    askInsurer: [
      "Which coverage policy or criteria was this decision based on?",
      "What records would support an appeal, and what is the deadline?",
      "Is this line listed as provider liability (CO) or patient responsibility (PR)?",
    ],
    faqs: [
      {
        question: "What is the difference between CO-50 and PR-50?",
        answer:
          "Both say the payer considered the service not medically necessary. CO-50 places the amount on the provider under the contractual group; PR-50 marks it as an amount that may be billed to the patient.",
      },
      {
        question: "Can I be billed for CO-50?",
        answer:
          "CO adjustments are generally not billed to the patient. If a CO-50 line appears on your statement, ask the provider why and whether you signed a waiver such as an ABN.",
      },
      {
        question: "What is an ABN in Medicare?",
        answer:
          "An Advance Beneficiary Notice of Non-coverage is a form providers give when they expect Medicare may not pay. CMS says it is issued to transfer potential financial liability to the beneficiary in certain instances.",
      },
      {
        question: "How do I appeal a medical necessity denial?",
        answer:
          "Ask your doctor for notes or a letter explaining why the care was needed, then file the appeal your EOB or Medicare Summary Notice describes before its deadline.",
      },
    ],
    sources: [S.abn, S.necessary, S.lcd],
    related: ["denial-code-co-11", "denial-code-co-167", "denial-code-co-96", "medicare-summary-notice-eob", "how-to-dispute-a-medical-bill"],
  },

  // ───────────────────────────── CO-96 ────────────────────────────
  {
    code: "96",
    group: "CO",
    short: "non-covered charge",
    metaTitle: "CO-96 non-covered charge: N130, PR-96 and next steps",
    metaDescription:
      "CO-96 marks a charge the payer doesn’t cover. Why the remark code beside it (often N130) holds the real reason, and how CO-96 differs from PR-96.",
    answer:
      "CO-96 means the insurer treated the charge as non-covered and didn’t pay it, and the CO group code generally puts that amount on the provider rather than you. The specific reason is in the remark code next to it — often N130, which points you to the plan’s benefit rules.",
    why: [
      "“Non-covered” is the vaguest wording on the list. It covers anything from a benefit your plan excludes to an item the payer won’t pay separately, so CO-96 alone tells you little.",
      "Many people search “PR-96” because the same reason often comes with the PR group code. With PR-96 the non-covered amount is marked as one that may be billed to you; with CO-96 it generally isn’t.",
    ],
    reading: [
      "X12’s usage note says reason 96 must come with at least one remark code, so look for it in the remark or message column. N130 reads: “Consult plan benefit documents/guidelines for information about restrictions for this service.” That sends you to your plan’s evidence of coverage or benefits booklet. Another remark seen with 96 is N425: “Statutorily excluded service(s).”",
      "Common causes: a service your plan excludes, a limit on how it may be provided, an item billed that the payer bundles or never pays, or a service that is only covered in certain settings. Read the benefit section the remark points to; if the service should be covered, ask for reprocessing or appeal. Deadlines vary by plan.",
    ],
    example: {
      caption: "An invented EOB extract for a dental-office visit billed to a medical plan",
      rows: [
        { label: "Exam billed", value: "$120.00", reading: "Allowed $80; plan paid $80; $40 is a CO-45 contractual write-off." },
        { label: "Night guard billed", value: "$350.00", reading: "An appliance the medical plan treats as excluded." },
        { label: "CO-96 + N130", value: "−$350.00", reading: "Non-covered; the remark points to the plan’s benefit restrictions." },
        { label: "Patient responsibility", value: "$0.00", reading: "Under CO, nothing is listed as the patient’s share on this EOB." },
      ],
      takeaway: "Billed $470 = exam ($80 paid + $40 CO-45) + night guard ($350 CO-96). The listed patient share is $0; had the code been PR-96, the $350 would have been marked as the patient’s.",
    },
    notMean: [
      "That the whole claim was denied — check which lines carry CO-96.",
      "That it’s the same as PR-96. The group code changes who the amount is assigned to.",
      "That the remark code is optional detail. For 96 it is where the actual reason sits.",
    ],
    askProvider: [
      "Which remark code came with CO-96 on my line, and what does it say?",
      "Did I sign a form agreeing to pay for a non-covered service?",
      "Was this billed to the right plan, for example medical rather than dental or vision?",
    ],
    askInsurer: [
      "Which section of my plan documents excludes or restricts this service?",
      "Is this line provider liability (CO) or my responsibility (PR)?",
      "If I think it should be covered, how and by when do I appeal?",
    ],
    faqs: [
      {
        question: "What does PR-96 N130 mean?",
        answer:
          "PR-96 is a non-covered charge marked as one that may be billed to the patient, and N130 says to consult the plan’s benefit documents for restrictions on the service. Read that section of your plan, then ask the insurer which rule applied.",
      },
      {
        question: "What is the difference between CO-96 and PR-96?",
        answer:
          "Both mean the charge isn’t covered. CO-96 generally places it on the provider; PR-96 marks it as an amount you may be billed for.",
      },
      {
        question: "Why is there always a remark code with CO-96?",
        answer:
          "X12’s rules for reason code 96 require at least one remark code, because “non-covered” on its own doesn’t say why.",
      },
      {
        question: "Can I appeal a CO-96 denial?",
        answer:
          "Yes. If your plan documents show the service is covered, ask the insurer to reprocess the claim or file an appeal before your plan’s deadline.",
      },
    ],
    sources: [S.rarc, S.internalAppeal, S.medicareCoverage],
    related: ["denial-code-co-204", "denial-code-co-50", "denial-code-co-234", "eob-remark-codes", "patient-responsibility-on-eob"],
  },
];
