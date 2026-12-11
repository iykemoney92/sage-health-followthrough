import type { DenialInput } from "@/lib/content/topics-denials";

/*
 * Sources are written inline (label + url copied from DENIAL_SOURCES in
 * topics-denials.ts) to avoid an import cycle. Two extra official pages were
 * fetched on 11 Dec 2026 and returned 200: HealthCare.gov “Annual limit” and
 * Medicare.gov “Your coverage options”, plus the CMS ABN page.
 */
const S = {
  internalAppeal: { label: "HealthCare.gov — Internal appeals", url: "https://www.healthcare.gov/appeal-insurance-company-decision/internal-appeals/" },
  medicareAppeal: { label: "Medicare.gov — How do I file an appeal?", url: "https://www.medicare.gov/claims-appeals/how-do-i-file-an-appeal" },
  cob: { label: "HealthCare.gov — Coordination of benefits", url: "https://www.healthcare.gov/glossary/coordination-of-benefits/" },
  cobMedicare: { label: "CMS — Coordination of benefits and recovery overview", url: "https://www.cms.gov/medicare/coordination-benefits-recovery/overview" },
  necessary: { label: "HealthCare.gov — Medically necessary", url: "https://www.healthcare.gov/glossary/medically-necessary/" },
  priorAuth: { label: "HealthCare.gov — Prior authorization", url: "https://www.healthcare.gov/glossary/prior-authorization/" },
  lcd: { label: "CMS — Local coverage determinations", url: "https://www.cms.gov/medicare/coverage/determination-process/local" },
  network: { label: "HealthCare.gov — Network", url: "https://www.healthcare.gov/glossary/network/" },
  medicareCoverage: { label: "Medicare.gov — What Medicare covers", url: "https://www.medicare.gov/coverage" },
  annualLimit: { label: "HealthCare.gov — Annual limit", url: "https://www.healthcare.gov/glossary/annual-limit/" },
  coverageOptions: {
    label: "Medicare.gov — Your coverage options (Original Medicare and Medicare Advantage)",
    url: "https://www.medicare.gov/basics/get-started-with-medicare/get-more-coverage/your-coverage-options",
  },
  abn: { label: "CMS — Advance Beneficiary Notice of Noncoverage (ABN)", url: "https://www.cms.gov/medicare/medicare-general-information/bni/abn" },
};

export const DENIAL_INPUTS_C: DenialInput[] = [
  // ───────────────────────────── CO-109 ─────────────────────────────
  {
    code: "109",
    group: "CO",
    short: "claim sent to the wrong payer",
    metaTitle: "CO-109 denial code: claim went to the wrong insurer",
    metaDescription:
      "CO-109 means this insurer says the claim belongs to another payer. Why it happens after a plan change or Medicare Advantage, and what to ask.",
    answer:
      "CO-109 means the insurer that received the claim says it is not the one responsible for it and the claim has to go to a different payer. It is a routing problem, not a decision about whether the care is covered. Under the CO group the amount is generally not billed to you while the provider sends the claim to the right insurer.",
    why: [
      "The line often shows the whole charge adjusted and $0 paid, so it looks like a flat refusal. In fact the insurer hasn’t judged the care at all; it has said “not ours”.",
      "It is easy to mix up with CO-22, which is about which of two insurers pays first under coordination of benefits. CO-109 is blunter: this payer says it shouldn’t be billed for this claim at all, perhaps because your coverage now sits with someone else.",
      "People who are sure they have insurance find it alarming. Usually the insurance is fine — the provider simply has old or incomplete details on file.",
    ],
    reading: [
      "Check the name of the payer at the top of the remittance or EOB and compare it with the card you use today. If they differ, you have probably found the cause.",
      "Common causes: you changed jobs or plans and the provider still has the old card; you joined a Medicare Advantage plan but the claim went to Original Medicare (Medicare.gov describes Medicare Advantage as a Medicare-approved plan from a private company that offers an alternative to Original Medicare, so its members’ claims normally go to the plan); a plan uses a separate company for some services, such as behavioral health, lab or pharmacy; or a workers’ compensation or auto claim was sent to your health plan.",
      "What usually happens next: the provider updates your insurance details and sends the claim to the correct payer. Filing deadlines vary by plan, so the sooner the right insurer gets it the better; Medicare generally requires claims to be filed within 12 months of the date of service.",
    ],
    example: {
      caption: "An invented Original Medicare remittance for a patient who joined a Medicare Advantage plan on 1 January. Not anyone’s real claim.",
      rows: [
        { label: "Payer on the remittance", value: "Original Medicare (Part B)", reading: "The clinic billed Medicare using the patient’s old red-white-and-blue card." },
        { label: "Blood test, 14 Feb, billed", value: "$185.00", reading: "The full charge for the lab work." },
        { label: "CO-109", value: "−$185.00", reading: "Medicare says this claim belongs to another payer — here, the patient’s Medicare Advantage plan." },
        { label: "Paid / patient responsibility", value: "$0.00 / $0.00", reading: "Nothing paid and nothing placed on the patient; no coverage decision has been made yet." },
      ],
      takeaway:
        "$185 billed = $185 CO-109 adjustment + $0 paid + $0 patient share. The next step is a new claim to the Medicare Advantage plan, which will make its own decision.",
    },
    notMean: [
      "That your insurance has lapsed. It usually means the claim went to the wrong place.",
      "That the service isn’t covered. The insurer that should decide that hasn’t seen the claim yet.",
      "That you should pay the full charge now. Ask the provider to rebill the correct insurer first.",
    ],
    askProvider: [
      "Which insurer did you bill, and what insurance details do you have on file for me?",
      "Can you send the claim to my current plan? Here is my new card.",
      "Will you hold the bill while the correct insurer processes it?",
    ],
    askInsurer: [
      "Was I covered by you on the date of service? If not, do you know who was?",
      "Do you use a separate company for this type of service, and where should claims go?",
      "Is there a filing deadline the provider needs to meet for this claim?",
    ],
    faqs: [
      {
        question: "Is CO-109 a denial?",
        answer:
          "Technically the claim is closed with no payment, but it isn’t a judgement on your care. The insurer is saying another payer is responsible, and the claim normally needs to be resubmitted there.",
      },
      {
        question: "Why did Medicare deny my claim with CO-109 when I have Medicare?",
        answer:
          "If you are in a Medicare Advantage plan, your claims normally go to that plan rather than Original Medicare. Give the provider your plan card and ask them to rebill.",
      },
      {
        question: "Can I be billed for CO-109?",
        answer:
          "The CO group generally means the amount isn’t billed to you on this claim. Once the correct insurer processes it, its EOB will show what, if anything, is your share.",
      },
      {
        question: "What is the difference between CO-109 and CO-22?",
        answer:
          "CO-22 says another plan may be primary under coordination of benefits. CO-109 says this payer is not responsible for the claim at all and it must go to the correct payer.",
      },
    ],
    sources: [S.coverageOptions, S.cob, S.cobMedicare],
    related: ["denial-code-co-22", "denial-code-co-27", "denial-code-co-29", "denial-code-co-16", "medicare-summary-notice-eob"],
  },

  // ───────────────────────────── CO-119 ─────────────────────────────
  {
    code: "119",
    group: "CO",
    short: "benefit limit already reached",
    metaTitle: "CO-119 meaning: your plan’s benefit maximum was used up",
    metaDescription:
      "CO-119 says a visit or dollar limit for the period was already reached. How to check the count, CO-119 vs PR-119, and the questions to ask.",
    answer:
      "CO-119 means the insurer says the benefit for this service has already reached its maximum for the period or occurrence — for example, a set number of therapy visits per plan year — so it paid nothing more on this line. With the CO group the amount is generally treated as the provider’s adjustment rather than your bill, but benefit-limit lines are often marked PR-119 instead, so check the letters on your own document.",
    why: [
      "Many people don’t know their plan counts visits for some services. HealthCare.gov describes an annual limit as a cap on the benefits your insurer will pay in a year, which can be a dollar amount or a number of visits, and can apply to particular services.",
      "The count can be wrong. Visits from a different clinic, a visit billed twice, or a visit counted in the wrong plan year can all use up the limit sooner than you expected.",
      "It looks similar to CO-151 (too many or too often) and CO-50 (not medically necessary). CO-119 isn’t saying the care wasn’t needed; it says the plan’s limit was already used.",
    ],
    reading: [
      "Look for the benefit-period dates and any “visits used” or “accumulator” figures on your EOB or member portal. Compare them with your own record of visits, including any at other providers for the same kind of care.",
      "Common causes: a yearly cap on physical, occupational or speech therapy, chiropractic or similar visits; a lifetime or per-occurrence cap on a specific item; visits counted under the wrong benefit (for example rehab instead of habilitation); or a plan year that resets on a date other than 1 January.",
      "What usually happens next: if the count is wrong, the insurer can correct it and reprocess. If the count is right, the provider or you can ask whether an exception or appeal is possible when more care is needed; appeal deadlines vary by plan. Whether you can be asked to pay depends on the group code and the provider’s contract, so ask before paying.",
    ],
    example: {
      caption: "An invented EOB benefit summary for outpatient physical therapy with a 20-visit yearly limit. Not anyone’s real plan.",
      rows: [
        { label: "Visit limit, plan year", value: "20 visits", reading: "The cap written in the plan’s benefit summary for this kind of therapy." },
        { label: "Visits already processed", value: "20", reading: "Includes 6 visits at a different clinic earlier in the year — worth checking." },
        { label: "Visit 21, 21 Oct, billed", value: "$140.00", reading: "The new visit the plan refused to pay for." },
        { label: "CO-119", value: "−$140.00", reading: "Benefit maximum reached; the whole line is adjusted under the CO group." },
        { label: "Plan paid", value: "$0.00", reading: "No payment because no visits were left." },
      ],
      takeaway:
        "20 visits allowed − 20 already used = 0 left, so visit 21’s $140 was adjusted in full: $140 billed = $140 CO-119 + $0 paid. If any of the 20 counted visits was a duplicate, the count is wrong and the line can be reprocessed.",
    },
    notMean: [
      "That the therapy or service wasn’t needed. It is about a limit, not medical necessity.",
      "That your coverage has ended. Other services are usually still covered.",
      "That the visit count is definitely right. Ask for the list of visits that were counted.",
    ],
    askProvider: [
      "Did you check my remaining visits before this appointment?",
      "Is this line written off under your contract, or will you bill me for it?",
      "If I need more visits, will you request an exception or support an appeal?",
    ],
    askInsurer: [
      "What is the limit for this benefit, and when does my benefit period reset?",
      "Can you list every visit counted towards it, with dates and providers?",
      "Is there an exception or appeal process for more visits, and what is the deadline?",
    ],
    faqs: [
      {
        question: "What is the difference between CO-119 and PR-119?",
        answer:
          "The reason is the same — benefit maximum reached. PR-119 points the amount at you; CO-119 generally treats it as the provider’s adjustment. Ask the provider which applies before paying.",
      },
      {
        question: "Can a CO-119 denial be appealed?",
        answer:
          "Yes, you can ask the insurer to review it, especially if the visit count is wrong. If the count is right, ask whether the plan allows exceptions; rules and deadlines vary by plan.",
      },
      {
        question: "When does the benefit maximum reset?",
        answer:
          "At the start of the plan’s benefit period, which isn’t always 1 January. Your plan documents or member services can tell you the date.",
      },
    ],
    sources: [S.annualLimit, S.internalAppeal],
    related: ["denial-code-co-151", "denial-code-co-96", "denial-code-co-204", "denial-code-co-50", "patient-responsibility-on-eob"],
  },

  // ───────────────────────────── CO-151 ─────────────────────────────
  {
    code: "151",
    group: "CO",
    short: "too many or too often",
    metaTitle: "CO-151 denial: service billed too often, and how it’s fixed",
    metaDescription:
      "CO-151 means the insurer thinks the records don’t support how many or how often. What paperwork usually fixes it and what to ask your provider.",
    answer:
      "CO-151 means the insurer decided the information it received doesn’t support the number of services billed or how often they were done — for example, a test repeated sooner than its policy allows, or more units than it expected. Under the CO group the reduced amount is generally the provider’s adjustment rather than something billed to you.",
    why: [
      "It sounds like an accusation of overbilling. It usually isn’t: it often means the records sent with the claim didn’t explain why the extra or earlier service was needed.",
      "It is easily confused with CO-119, where a fixed benefit limit was used up. CO-151 is about whether the paperwork supports the quantity or frequency, so better documentation can change the outcome.",
      "Only part of a claim may be affected. The first test in a month can be paid and the repeat adjusted, so the totals look puzzling unless you read line by line.",
    ],
    reading: [
      "Find the line with CO-151 and note its date and units. Then look for an earlier line for the same service: CO-151 is often about the gap between the two, or about the units on one line.",
      "Common causes: a lab test or imaging repeated within a period the payer’s coverage policy limits (Medicare’s local coverage determinations, for example, can set frequency rules for some services); more units or sessions than the payer thinks the diagnosis supports; or medical records that don’t mention the reason for the repeat, such as a change in symptoms.",
      "What usually happens next: the provider can send records explaining the need and ask for reconsideration, or appeal; deadlines vary by plan. For people with Original Medicare, a provider who expects Medicare not to pay may give an Advance Beneficiary Notice (ABN) beforehand; CMS says the ABN can transfer potential financial liability to the patient in certain instances, so check whether you signed one.",
    ],
    example: {
      caption: "An invented remittance for two of the same blood test three weeks apart. Not anyone’s real claim.",
      rows: [
        { label: "Test 1, 3 Feb, billed", value: "$60.00", reading: "First test of the month." },
        { label: "Test 1: CO-45 / paid", value: "−$18.00 / $42.00", reading: "Normal in-network discount; the rest paid." },
        { label: "Test 2, 24 Feb, billed", value: "$60.00", reading: "Same test repeated three weeks later." },
        { label: "Test 2: CO-151", value: "−$60.00", reading: "The payer says the records don’t support repeating it this soon." },
        { label: "Totals", value: "$120.00 billed, $42.00 paid", reading: "Nothing on either line is marked PR." },
      ],
      takeaway:
        "$120 billed = $18 CO-45 + $60 CO-151 + $42 paid. If the doctor’s notes show why the repeat was needed, the provider can send them and ask for the second test to be reconsidered.",
    },
    notMean: [
      "That your provider committed fraud. It usually means the claim lacked supporting detail.",
      "That the care was unnecessary in your doctor’s view. It is the payer’s view of the paperwork.",
      "That the whole claim was denied. Often only the extra service or units were adjusted.",
      "That nothing can change. Records explaining the need can lead to a different decision.",
    ],
    askProvider: [
      "Did you send notes explaining why the service was repeated or why this many units were needed?",
      "Will you ask the insurer to reconsider with my records?",
      "Did I sign an ABN or similar notice for this service?",
    ],
    askInsurer: [
      "What frequency or quantity does your policy allow for this service?",
      "What documentation would support the number billed?",
      "How do I or my provider ask for a review, and by when?",
    ],
    faqs: [
      {
        question: "Can CO-151 be appealed?",
        answer:
          "Yes. The usual route is for the provider to send records showing why the extra or repeated service was needed. Appeal deadlines vary by plan.",
      },
      {
        question: "Can I be billed for CO-151?",
        answer:
          "Under the CO group the amount is generally the provider’s adjustment. Ask the billing office before paying, especially if you signed a notice such as an ABN.",
      },
      {
        question: "What is the difference between CO-151 and CO-119?",
        answer:
          "CO-119 means a fixed benefit limit was already reached. CO-151 means the payer thinks the records don’t support how many or how often, which documentation can sometimes change.",
      },
    ],
    sources: [S.lcd, S.abn, S.necessary],
    related: ["denial-code-co-119", "denial-code-co-50", "denial-code-co-252", "denial-code-co-18", "how-to-dispute-a-medical-bill"],
  },

  // ───────────────────────────── CO-167 ─────────────────────────────
  {
    code: "167",
    group: "CO",
    short: "diagnosis not covered",
    metaTitle: "CO-167 explained: the diagnosis on the claim isn’t covered",
    metaDescription:
      "CO-167 ties the denial to the diagnosis code, not the service. How to check whether it was coded right, and what to ask your provider and plan.",
    answer:
      "CO-167 means the insurer won’t pay because of the diagnosis on the claim: the condition coded on that line isn’t one the plan covers for payment. With the CO group the amount is generally the provider’s adjustment rather than your bill, and the first thing to check is whether the right diagnosis code was used.",
    why: [
      "The service itself may be covered. A plan can pay for an office visit for one reason and refuse the same visit when the claim lists a diagnosis it excludes.",
      "It looks a lot like CO-11 (the diagnosis doesn’t match the procedure) and CO-50 (not medically necessary). CO-167 is narrower: the diagnosis listed is itself not covered.",
      "Patients rarely see the diagnosis codes, so the cause is invisible until you ask for the itemized bill or the claim detail.",
    ],
    reading: [
      "Ask for the ICD-10 diagnosis codes the provider put on the claim, and check which one is linked to the denied line. The first-listed or linked diagnosis is what the insurer reads.",
      "Common causes: a diagnosis the plan excludes, such as routine vision billed to a medical plan, or a condition listed in the plan’s exclusions; a vague or “screening” code used where a more specific code describes your symptoms; the wrong diagnosis linked to the line; or a typing error in the code.",
      "What usually happens next: if the coding was wrong, the provider can correct the claim and resubmit — your records must support the new code. If the coding was right and the condition is excluded, the denial is a plan exclusion; you can still ask for an internal appeal if you think the plan covers it.",
    ],
    notMean: [
      "That your diagnosis is wrong or disputed medically. It is about what the plan pays for.",
      "That the provider can change the code just to get paid. Any correction has to match your records.",
      "That every service for this condition will be denied. Check each line and each code.",
    ],
    askProvider: [
      "Which diagnosis codes were on the claim, and which one was linked to this line?",
      "Was that the most specific code your notes support, or should the claim be corrected?",
      "If it is corrected, will you resubmit it and hold the bill meanwhile?",
    ],
    askInsurer: [
      "Which diagnosis caused the denial, and where does my plan exclude it?",
      "Would this service be covered with a different, accurate diagnosis?",
      "How do I appeal if I think my plan covers this condition?",
    ],
    faqs: [
      {
        question: "Is CO-167 the same as not medically necessary?",
        answer:
          "Not quite. CO-50 says the payer doesn’t consider the service necessary; CO-167 says the diagnosis on the claim isn’t covered. Both can be reviewed, but the fixes differ.",
      },
      {
        question: "What is the difference between CO-167 and CO-11?",
        answer:
          "CO-11 means the diagnosis doesn’t fit the procedure billed, usually a coding mismatch. CO-167 means the diagnosis itself isn’t covered by the payer.",
      },
      {
        question: "Can I be billed for a CO-167 denial?",
        answer:
          "Under the CO group the amount is generally not billed to the patient. If it appears on your bill, ask the billing office why before paying.",
      },
      {
        question: "Can the diagnosis code be changed after a denial?",
        answer:
          "Only if the original code was wrong and your medical records support a different one. The provider then sends a corrected claim.",
      },
    ],
    sources: [S.necessary, S.medicareCoverage, S.internalAppeal],
    related: ["denial-code-co-11", "denial-code-co-50", "denial-code-co-204", "denial-code-co-96", "icd-10-code-on-medical-bill"],
  },

  // ───────────────────────────── CO-170 ─────────────────────────────
  {
    code: "170",
    group: "CO",
    short: "wrong type of provider billed",
    metaTitle: "CO-170: denied for the type of provider — reasons and fixes",
    metaDescription:
      "CO-170 is about who performed or billed the service, not the care itself. Common credentialing and claim-setup causes, and what to ask.",
    answer:
      "CO-170 means the insurer won’t pay for the service when it is performed or billed by this kind of provider — for example, the plan doesn’t recognize that license type for the service, or the claim lists the wrong rendering provider. With the CO group the amount is generally the provider’s adjustment rather than something billed to you.",
    why: [
      "It sounds like the provider isn’t qualified. Usually it means the payer’s rules about which provider types can bill a service, or how the provider is enrolled with the plan, don’t match the claim.",
      "It is easy to confuse with CO-242 (not a network or primary care provider). CO-242 is about network status; CO-170 is about the type of provider.",
      "Your visit may have felt routine — the same clinic, a different clinician. The change in who saw you or who was named on the claim can be enough to trigger it.",
    ],
    reading: [
      "Check the rendering and billing provider names on the EOB or remittance. If someone other than the clinician you saw is listed, or a group name appears where a person was expected, note it.",
      "Common causes: a plan that pays for a service only from certain license types; a clinician who isn’t yet fully enrolled or credentialed with the plan under the right specialty; a claim that names a supervising or assisting clinician incorrectly; or a facility or supplier billing something the plan only pays a physician for.",
      "What usually happens next: when the claim was set up wrongly, the provider corrects the rendering provider or enrollment details and resubmits. When the plan genuinely doesn’t pay that provider type, the provider may be able to appeal, and you can ask whether a different covered provider is available for future care.",
    ],
    notMean: [
      "That the person who treated you is unqualified or unlicensed.",
      "That the service is never covered. The same service may be paid when billed by a provider type the plan accepts.",
      "That you chose the wrong provider. Claim setup and enrollment are the provider’s responsibility to check.",
    ],
    askProvider: [
      "Who is listed as the rendering provider on this claim, and is that the person I saw?",
      "Is that clinician enrolled with my plan under the right specialty for this service?",
      "Can you correct and resubmit the claim, and will you hold the bill until then?",
    ],
    askInsurer: [
      "Which provider types do you pay for this service under my plan?",
      "Is the problem the provider type, or how the provider is enrolled with you?",
      "Are there covered providers near me for this service?",
    ],
    faqs: [
      {
        question: "Is CO-170 a denial?",
        answer:
          "Yes, the line was not paid, but the reason is who performed or billed it rather than the care itself. Many are fixed by correcting the claim or the provider’s enrollment.",
      },
      {
        question: "What is the difference between CO-170 and CO-242?",
        answer:
          "CO-242 means the service wasn’t provided by a network or primary care provider. CO-170 means the payer doesn’t pay this type of provider for the service.",
      },
      {
        question: "Can I be billed for CO-170?",
        answer:
          "Under the CO group the amount is generally treated as the provider’s adjustment. If it reaches your bill, ask the provider to explain before paying.",
      },
    ],
    sources: [S.network, S.internalAppeal],
    related: ["denial-code-co-242", "denial-code-co-16", "denial-code-co-96", "denial-code-co-204", "claim-denied-on-eob"],
  },

  // ───────────────────────────── CO-197 ─────────────────────────────
  {
    code: "197",
    group: "CO",
    short: "no prior authorization on file",
    metaTitle: "CO-197 denial code (no prior authorization): next steps",
    metaDescription:
      "CO-197 means the required approval wasn’t on file when the claim arrived. How to check if one existed, who usually carries it, and how appeals work.",
    answer:
      "CO-197 means the insurer required approval in advance — a precertification, prior authorization or notification — and none was on file for this service when the claim was processed. Under the CO group the amount is generally treated as the provider’s responsibility rather than billed to you, because getting the approval is usually the provider’s job, but check your own EOB and plan.",
    why: [
      "Patients often assume an approval was obtained because the provider booked the scan or procedure. Sometimes it was, but under a different code, date or provider, and the insurer can’t match it to the claim.",
      "It is different from an authorization request that was refused. CO-197 says the approval is absent; a refused request is a medical-necessity decision with its own letter and appeal route.",
      "The amounts involved can be large — imaging, surgery or a hospital stay — so the full charge sitting on a line marked “denied” is alarming even when it is a CO adjustment.",
    ],
    reading: [
      "Check whether you received an approval letter or reference number. If you did, compare its service, dates and provider with the claim; a mismatch is a common reason the insurer didn’t find it.",
      "Common causes: no request was made; the approval was made for a different service or facility than the one billed; the approval expired before the date of service; the visit count on the approval was used up; or an urgent admission wasn’t notified to the plan within the time it required.",
      "What usually happens next: if an approval existed, the provider sends the number and asks the insurer to reprocess. If none existed, the provider may ask for a retroactive authorization where the plan allows it, or appeal; rules and deadlines vary by plan. For Medicare Advantage and Medicare claims, Medicare’s own appeal process applies.",
    ],
    example: {
      caption: "An invented remittance for an office visit and an MRI booked the same day. Not anyone’s real claim.",
      rows: [
        { label: "Office visit, billed", value: "$180.00", reading: "No approval needed for this visit." },
        { label: "Visit: CO-45 / PR-3 / paid", value: "−$60.00 / $30.00 / $90.00", reading: "In-network discount, a $30 copay for the patient, and the plan’s payment." },
        { label: "MRI, billed", value: "$1,450.00", reading: "The plan requires prior authorization for this scan." },
        { label: "MRI: CO-197", value: "−$1,450.00", reading: "No authorization on file; nothing paid, nothing placed on the patient on this line." },
      ],
      takeaway:
        "Visit: $180 = $60 CO-45 + $30 PR-3 copay + $90 paid. MRI: $1,450 = $1,450 CO-197. Only the $30 copay is marked as the patient’s share; the MRI line depends on the provider finding or obtaining an authorization.",
    },
    notMean: [
      "That the insurer reviewed the care and decided it wasn’t needed. It says the approval was missing.",
      "That you should have got the approval yourself. Who must request it depends on the plan; often it is the provider.",
      "That the decision is final. A matched or retroactive authorization, or an appeal, can lead to reprocessing.",
      "That every later service is affected. Each service that needs approval is checked separately.",
    ],
    askProvider: [
      "Did you request prior authorization for this service? What is the reference number?",
      "Does the approval match the service, dates and facility on the claim?",
      "Will you ask for a retroactive authorization or appeal, and hold my bill meanwhile?",
    ],
    askInsurer: [
      "Is there any authorization on file for me for this service or date?",
      "Who was responsible for getting it under my plan — the provider or me?",
      "Do you accept retroactive authorization requests, and how do I appeal?",
    ],
    faqs: [
      {
        question: "Can I be billed for CO-197?",
        answer:
          "With the CO group the amount is generally treated as the provider’s responsibility, not billed to the patient. If you receive a bill for it, ask the provider why before paying.",
      },
      {
        question: "What is the difference between CO-197 and PR-197?",
        answer:
          "Both mean the approval was missing. PR-197 points the amount at the patient — for example, where the plan made the member responsible for getting approval — while CO-197 generally keeps it with the provider.",
      },
      {
        question: "Can a missing prior authorization be fixed after the service?",
        answer:
          "Sometimes. If an approval existed, the provider can send it. Some plans accept retroactive requests in limited cases; others only through appeal.",
      },
      {
        question: "Is CO-197 the same as a prior authorization denial?",
        answer:
          "No. CO-197 means no approval was on file. A prior authorization denial means a request was made and the insurer said no.",
      },
    ],
    sources: [S.priorAuth, S.internalAppeal, S.medicareAppeal],
    related: ["what-is-prior-authorization", "prior-authorization-denied", "denial-code-co-50", "denial-code-co-16", "denial-code-co-242"],
  },
];
