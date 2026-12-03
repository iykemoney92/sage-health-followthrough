import type { Guide, GuideSource } from "../types";
import { SRC } from "../sources";
import { CHECK_IN_TEASER, IMG, media, teaser } from "./media";

/**
 * Work wellbeing, part B: burnout, switching off, breathing, Sunday dread and working late.
 * Every sentence in quotation marks under "What the NHS says" was checked word for word
 * against the live nhs.uk page on 3 December 2026.
 */

const SRC_TIPS: GuideSource = {
  label: "NHS: 10 stress busters",
  url: "https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/tips-to-reduce-stress/",
};

const SRC_BREATHING: GuideSource = {
  label: "NHS: Breathing exercises for stress",
  url: "https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/",
};

const SRC_GET_HELP: GuideSource = {
  label: "NHS: Get help with stress (including self-referral to NHS talking therapies)",
  url: "https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/stress/",
};

const NOT_THERAPY =
  "Nura is a wellbeing companion, not therapy or an emergency service. If you're struggling to cope or in crisis, the NHS lists where to get urgent help, and Samaritans are on 116 123 in the UK at any time (call or text 988 in the US).";

export const WORK_WELLBEING_B: Guide[] = [
  {
    slug: "signs-of-burnout-at-work",
    category: "work-wellbeing",
    question: "Signs of burnout at work",
    title: "Signs of burnout at work",
    description:
      "The signs of burnout at work that show up before you call it that, a one-week log to tell a busy patch from burnout, and where to get support.",
    answer:
      "Burnout at work usually shows as exhaustion that a weekend doesn't fix, feeling detached or cynical about a job you used to care about, and struggling to concentrate or finish things you'd normally manage. It tends to build slowly from long-term stress, so the early signs are easy to wave away as just being busy.",
    why:
      "Burnout rarely arrives on one bad day. It creeps in through small changes: you stop enjoying lunch with colleagues, Sunday evenings start to feel heavy, you snap at people you like, you need more coffee to get going and more wine to come down. Because each change looks reasonable on its own, and because being stretched is normal in many jobs, people tend to notice burnout only when they're already running on empty.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS doesn't publish a separate checklist for burnout. It treats it as where long-term stress can lead. On its Every Mind Matters stress page it says: \"Experiencing long-term stress or severe stress can lead to feeling physical, mental and emotional exhaustion, often called \"burnout\"\".",
          "So the signs worth watching are the stress signs the NHS lists (irritability, feeling overwhelmed, racing thoughts, headaches, changes in eating, drinking or exercise, and avoiding people or things you used to enjoy) when they've hung around for weeks rather than days.",
        ],
      },
      {
        heading: "A one-week log: busy patch or burnout?",
        paras: [
          "Take Priya, 29, a project coordinator. For one week she wrote three words each evening: energy (1 to 5), mood in a word, and one thing she avoided. By Friday her notes read: energy 2, 2, 1, 2, 1; \"flat\", \"snappy\", \"numb\", \"fine\", \"done\"; skipped the gym, ignored a friend's message, ate at her desk every day.",
          "A busy patch usually has a shape: it peaks, then eases when the deadline passes. What stood out in Priya's week was that nothing lifted, even on the quiet Wednesday. That flatness, rather than any single bad day, is what made her take it seriously and talk to someone.",
        ],
      },
    ],
    steps: [
      {
        title: "Check whether rest still works",
        body: "After a weekend or a day off, do you feel even slightly restored? If rest has stopped working, that matters more than how busy you are.",
      },
      {
        title: "Notice what you've dropped",
        body: "List the things you've quietly stopped doing in the last month: seeing friends, exercise, hobbies, proper meals. Avoidance is one of the signs the NHS lists.",
      },
      {
        title: "Log it for a week",
        body: "Three words a night (energy, mood, what you avoided) gives you something more solid than \"I'm just tired\".",
      },
      {
        title: "Tell one person",
        body: "A friend, partner, colleague or manager. Saying it out loud often makes it clearer how long it's been going on.",
      },
      {
        title: "Know where support is",
        body: "The NHS says adults in England can refer themselves to NHS talking therapies for stress. If it feels urgent, NHS 111 can point you to the right help.",
      },
    ],
    avoid: [
      "Waiting for a holiday to fix it. If rest isn't restoring you, a week away usually isn't enough on its own.",
      "Treating it as a willpower problem and working harder to catch up.",
      "Leaning on caffeine to start the day and alcohol to end it.",
      "Comparing yourself with a colleague who seems fine.",
    ],
    nura:
      "Nura can help you see the pattern rather than guess at it. Tell it what's been going on in your own words, and it keeps a simple Care plan and checks in at a time you choose, such as after work, in the app, on WhatsApp or with a short call. It remembers your answers, so a week of \"flat\" doesn't get lost. If you connect Apple Health or Health Connect, check-ins can notice your sleep and steps (only the types you allow). It doesn't diagnose burnout. " +
      NOT_THERAPY,
    faqs: [
      {
        q: "Is burnout the same as stress?",
        a: "Not quite. The NHS describes burnout as the exhaustion that long-term or severe stress can lead to. Stress can come and go with a deadline; burnout tends to stay even when things quieten down.",
      },
      {
        q: "Can you be burnt out and still doing your job?",
        a: "Yes. Many people keep performing on the outside while feeling empty, numb or exhausted. Still getting things done isn't proof you're fine.",
      },
      {
        q: "What should I do first if I think I'm burnt out?",
        a: "Tell someone you trust and start noting how you feel each day. If you're struggling to cope, the NHS says you can refer yourself to NHS talking therapies, or call NHS 111 if you need help urgently.",
      },
    ],
    sources: [SRC.stress, SRC_GET_HELP, SRC.urgentMentalHealth],
    related: ["how-to-recover-from-burnout-while-still-working", "how-to-manage-stress-from-work", "how-to-deal-with-sunday-scaries", "daily-wellbeing-check-in"],
    media: media(
      IMG.describe,
      "Nura's \"Tell Nura what's going on\" screen, where you can pick a starter like feeling overwhelmed or work stress, or write it in your own words.",
    ),
    teaser: CHECK_IN_TEASER,
  },
  {
    slug: "how-to-recover-from-burnout-while-still-working",
    category: "work-wellbeing",
    question: "How to recover from burnout while still working",
    title: "How to recover from burnout while still working",
    description:
      "Recover from burnout without quitting: cut the load you can, protect sleep and one evening, and a word-for-word script for the talk with your manager.",
    answer:
      "Recovering from burnout while still working means lowering the load wherever you can, protecting basic recovery (sleep, food, one evening a week that's yours), and asking for changes at work rather than pushing through. It's slower than a long break, so aim for small weekly improvements, not a quick fix.",
    why:
      "The usual advice for burnout is to step away, but most people can't just stop working. That leaves you trying to recover in the same conditions that drained you. The trap is to treat recovery as one more task to perform well, or to wait until you feel better before asking for help, when asking is often what makes feeling better possible.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS doesn't have a guide called \"burnout recovery\", but its 10 stress busters page covers the part most people resist. It says: \"Working smarter means prioritising your work, concentrating on the tasks that'll make a real difference.\" And, more bluntly: \"Accept that you will not have time for everything.\"",
        ],
      },
      {
        heading: "A script for the conversation with your manager",
        paras: [
          "Keep it short, specific and about the work. You don't have to share more about your health than you want to. Something like:",
        ],
        list: [
          "\"I want to flag that I've been running at a pace I can't keep up, and it's starting to affect my work.\"",
          "\"These are the three things on my plate that matter most. Can we agree which of the others can wait or move?\"",
          "\"For the next month, I'd like to finish on time most days. Can we review how it's going in four weeks?\"",
        ],
      },
    ],
    steps: [
      {
        title: "Write down everything you're carrying",
        body: "Work tasks and home ones. Seeing it all on one page makes it easier to choose what to drop, delay or hand over.",
      },
      {
        title: "Pick the few tasks that matter",
        body: "Mark the handful that make a real difference this week. Do those first and let the rest wait.",
      },
      {
        title: "Ask for one change at work",
        body: "Fewer meetings, a deadline moved, cover for one task. One concrete request is easier to agree than \"I need less work\".",
      },
      {
        title: "Guard sleep and one evening",
        body: "Set a regular finish time and keep one evening a week for something that's just for you.",
      },
      {
        title: "Lower the bar outside work too",
        body: "Simpler meals, fewer plans, saying no to the optional. Recovery needs spare capacity.",
      },
      {
        title: "Review weekly, not daily",
        body: "Some days will feel worse. Look at whether this week was a little easier than last.",
      },
    ],
    avoid: [
      "Waiting until you feel better to ask for help at work.",
      "Turning recovery into a project with a strict routine you then feel guilty about missing.",
      "Using weekends to catch up on work so Monday feels less bad.",
      "Relying on alcohol or caffeine to get through the week.",
    ],
    nura:
      "Nura can keep recovery small enough to stick. Tell it what you're carrying and the one or two things you want to protect, like finishing on time or a free evening. It keeps a simple Care plan, checks in at the times you choose (\"after work\" included) in the app, on WhatsApp or with a short call, remembers how the week went, and shrinks the step on a hard week instead of nagging. " +
      NOT_THERAPY,
    faqs: [
      {
        q: "How long does it take to recover from burnout?",
        a: "It varies from person to person, and it's usually slower if you're still working. Look for small changes week to week, like rest helping a little again, rather than a set date.",
      },
      {
        q: "Should I tell my manager I'm burnt out?",
        a: "It's your choice how much to share. Many people find it easier to talk about workload and specific changes than to use the word burnout. If you have occupational health or an employee support line, they can help too.",
      },
      {
        q: "What if nothing changes at work?",
        a: "Focus on what you can control, and get support for yourself. The NHS says you can refer yourself to NHS talking therapies if you're struggling to cope with stress.",
      },
    ],
    sources: [SRC_TIPS, SRC_GET_HELP, SRC.stress, SRC.urgentMentalHealth],
    related: ["signs-of-burnout-at-work", "how-to-stop-working-late", "how-to-manage-stress-from-work", "how-to-switch-off-from-work"],
    media: media(
      IMG.goals,
      "Nura's first screen asks what you want help with, from sleep and energy to stress and work stress.",
    ),
    teaser: teaser(
      IMG.todayCard,
      "Recovery in small steps, checked on",
      "Tell Nura the one thing you're protecting this week. It checks in at a time you choose and makes the step smaller on a hard week.",
      "Start free with Nura",
      "check_in",
    ),
  },
  {
    slug: "how-to-switch-off-from-work",
    category: "work-wellbeing",
    question: "How to switch off from work (especially at night)",
    title: "How to switch off from work at night",
    description:
      "Switch off from work in the evening with a 10-minute shutdown ritual, a clear line between work and home, and what to do when work thoughts return at 11pm.",
    answer:
      "To switch off from work, end the day with a short shutdown ritual: write down what's unfinished and the first task for tomorrow, close every work app, and do one thing that marks the change, like a walk or changing clothes. If work thoughts come back later, jot them down and bring your attention back to what you're doing.",
    why:
      "When your laptop lives on the kitchen table and your work chat is on your phone, there's no commute or office door to tell your brain the day is over. Unfinished tasks keep looping because your mind is trying not to forget them. Without a clear end point, work leaks into dinner, the sofa and then bed.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "Two lines from the NHS fit switching off well. On planning, Every Mind Matters says: \"Planning ahead for upcoming stressful days or events – creating a to-do list, planning your journey and listing things you need to take – can really help to relieve stress.\"",
          "And in its 5 steps to mental wellbeing: \"Paying more attention to the present moment can improve your mental wellbeing.\" A shutdown list handles tomorrow so the evening can be about now.",
        ],
      },
      {
        heading: "A sample 10-minute shutdown ritual",
        paras: ["Adapt it to your job. The point is doing the same few steps every day:"],
        list: [
          "Minute 0 to 3: write every open loop on one list, even tiny ones.",
          "Minute 3 to 5: circle the first task for tomorrow morning.",
          "Minute 5 to 7: reply \"I'll pick this up tomorrow\" to anything that can't wait silently.",
          "Minute 7 to 8: close email and chat, and log out of work apps on your phone if you can.",
          "Minute 8 to 10: say \"done for today\" (out loud helps), shut the laptop and put it out of sight.",
          "Then a marker: walk round the block, change clothes, or put a particular song on.",
        ],
      },
    ],
    steps: [
      {
        title: "Set a finish time",
        body: "Pick a time you'll stop most days and put it in your calendar, so meetings stop landing after it.",
      },
      {
        title: "Do the shutdown ritual",
        body: "Unfinished list, tomorrow's first task, apps closed. The same steps each day turn it into a habit.",
      },
      {
        title: "Mark the change",
        body: "Without a commute, make one: a short walk, a shower, changing out of work clothes.",
      },
      {
        title: "Keep work off your evening phone",
        body: "Mute work chat notifications after your finish time, or move the apps off your home screen.",
      },
      {
        title: "Have a plan for 11pm thoughts",
        body: "Keep a notepad by the bed. Write the thought down, tell yourself it's on the list, and go back to your book.",
      },
    ],
    avoid: [
      "Checking email \"just once\" after dinner. One message is usually enough to restart the loop.",
      "Trying to force work thoughts away. Writing them down works better than fighting them.",
      "Working from the sofa or bed, so home stops feeling like home.",
    ],
    nura:
      "Nura can be the end-of-day nudge. Set a check-in for \"after work\" (it asks once when that is and remembers), in the app, on WhatsApp or with a short call, and it asks how the shutdown went and what's still on your mind. It keeps a simple Care plan and remembers your answers, so you can see whether evenings are getting quieter. " +
      NOT_THERAPY,
    faqs: [
      {
        q: "Why can't I stop thinking about work at night?",
        a: "Unfinished tasks tend to keep looping until they're captured somewhere. Writing them down, with a first step for tomorrow, often helps your mind let go.",
      },
      {
        q: "How do I switch off when I work from home?",
        a: "Create the boundary a commute used to give you: a fixed finish time, a short shutdown routine, the laptop out of sight, and something like a walk to mark the change.",
      },
      {
        q: "Is it bad to check work email in the evening?",
        a: "Not always, but if it keeps you thinking about work all evening, try a set cut-off and mute notifications after it.",
      },
    ],
    sources: [SRC.stress, SRC.fiveSteps],
    related: ["how-to-stop-working-late", "bedtime-routine-for-adults", "breathing-exercises-for-stress", "how-to-manage-stress-from-work"],
    media: media(
      IMG.todayCard,
      "A real Nura check-in card, \"Unwinding after nonstop work\", asking how tonight's wind-down is going.",
    ),
    teaser: CHECK_IN_TEASER,
  },
  {
    slug: "breathing-exercises-for-stress",
    category: "work-wellbeing",
    question: "Breathing exercises for stress and anxiety",
    title: "Breathing exercises for stress and anxiety",
    description:
      "The NHS breathing exercise for stress, step by step, plus how to fit it into a working day: before a meeting, at your desk and after a hard call.",
    answer:
      "A simple breathing exercise for stress is to sit or stand comfortably, breathe in gently through your nose counting from 1 to 5, then breathe out through your mouth counting from 1 to 5, letting the breath go down into your belly. Keep going for at least 5 minutes, and practise regularly rather than only when you're stressed.",
    why:
      "Breathing exercises sound too simple to help, so people either skip them or try one only in the middle of a stressful moment, find it awkward, and give up. Like most skills, it's easier to use under pressure if you've practised when you're calm. The other problem is remembering: on a busy day it's the first thing to go.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS breathing page describes its technique like this: \"This calming breathing technique for stress, anxiety and panic takes just a few minutes and can be done anywhere.\" It also says: \"You will get the most benefit if you do it regularly, as part of your daily routine.\"",
          "Its steps: get comfortable, let your breath flow as deep into your belly as is comfortable without forcing it, breathe in through your nose and out through your mouth, count from 1 to 5 if it helps (you may not reach 5 at first), and repeat for at least 5 minutes.",
        ],
      },
      {
        heading: "Three places to fit it into a working day",
        paras: ["You don't need a quiet room. Try:"],
        list: [
          "Before a meeting you're dreading: two minutes in your chair, feet flat on the floor, camera off if it's a video call.",
          "At your desk after lunch: a full 5 minutes, as your regular practice slot.",
          "After a hard call or message: a few slow breaths before you reply, so you answer rather than react.",
        ],
      },
    ],
    steps: [
      {
        title: "Get comfortable",
        body: "Sit with your back supported, stand, or lie down. Feet flat and roughly hip-width apart. Loosen anything tight.",
      },
      {
        title: "Breathe into your belly",
        body: "Let the breath flow as deep down as feels comfortable, without forcing it.",
      },
      {
        title: "In through the nose, counting to 5",
        body: "Breathe in gently and regularly. If you can't reach 5 at first, that's fine.",
      },
      {
        title: "Out through the mouth, counting to 5",
        body: "Let it flow out gently, counting again if that helps.",
      },
      {
        title: "Keep going for 5 minutes",
        body: "Set a timer so you're not watching the clock.",
      },
      {
        title: "Give it a regular slot",
        body: "Same time each day, like after lunch, so it's familiar when you need it most.",
      },
    ],
    avoid: [
      "Forcing big, deep breaths. The NHS says not to force it.",
      "Only trying it in a crisis and deciding it doesn't work.",
      "Stopping after a few breaths. Aim for at least 5 minutes when you can.",
    ],
    nura:
      "Nura can help breathing practice become a habit. Tell it you want to practise daily and when suits you, and it checks in at that time, in the app, on WhatsApp or with a short call, asking whether you managed it and how you felt. It remembers your answers and keeps a simple Care plan, so you can see how often you're actually practising. " +
      NOT_THERAPY,
    faqs: [
      {
        q: "How long should I do breathing exercises for?",
        a: "The NHS exercise suggests at least 5 minutes, and says you'll get the most benefit doing it regularly as part of your daily routine.",
      },
      {
        q: "Do breathing exercises help with anxiety?",
        a: "The NHS describes its breathing technique as calming for stress, anxiety and panic. If anxiety is affecting your daily life, the NHS says you can refer yourself to NHS talking therapies.",
      },
      {
        q: "Can I do breathing exercises at work?",
        a: "Yes. The NHS says this one can be done anywhere, sitting in a chair or standing, which makes it easy to use at a desk.",
      },
    ],
    sources: [SRC_BREATHING, SRC_GET_HELP, SRC.urgentMentalHealth],
    related: ["how-to-switch-off-from-work", "how-to-deal-with-sunday-scaries", "how-to-manage-stress-from-work", "how-to-stay-consistent-with-healthy-habits"],
    media: media(
      IMG.channels,
      "Nura's setup screen for how check-ins reach you: in the app, on WhatsApp or as a short phone call.",
    ),
    teaser: teaser(
      IMG.todayCard,
      "A daily nudge to practise",
      "Choose a time, like after lunch, and Nura checks in to ask whether you got your 5 minutes in, in the app, on WhatsApp or with a short call.",
      "Start free with Nura",
      "check_in",
    ),
  },
  {
    slug: "how-to-deal-with-sunday-scaries",
    category: "work-wellbeing",
    question: "How to deal with the Sunday scaries",
    title: "How to deal with the Sunday scaries",
    description:
      "Why Sunday evenings fill with dread about Monday, a plan for your Sunday from afternoon to bedtime, and how to tell when it's more than the weekend ending.",
    answer:
      "To deal with the Sunday scaries, move the Monday planning to Friday afternoon, give Sunday evening something you look forward to, and keep a short, fixed routine for the last hours of the weekend. If the dread is about something specific at work, name it, because a vague feeling is harder to handle than a clear problem.",
    why:
      "The Sunday scaries are that low, anxious feeling as the weekend ends and Monday comes into view. It's often not one thing but a blur: the inbox you haven't seen, a meeting you're dreading, the sense that the weekend went too fast. Because it's vague, people try to drown it out with scrolling or a late night, which makes Monday feel worse.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS stress page makes a point that fits the Sunday scaries well: \"It's not always easy to recognise when stress is the reason you're feeling or acting differently.\"",
          "It also says: \"try not to tell yourself that you're alone – most people feel stressed at some point in their life and support is available\". The NHS doesn't use the phrase \"Sunday scaries\", but its stress advice, like planning ahead and talking to someone, applies.",
        ],
      },
      {
        heading: "A Sunday plan, afternoon to bedtime",
        paras: ["Take Tom, 33, who works in sales and used to spend Sunday nights refreshing his inbox. His plan now:"],
        list: [
          "Friday, 4:30pm: a 10-minute list of Monday's first three tasks, so there's nothing to plan on Sunday.",
          "Sunday, 3pm: outside for an hour, a walk or football with friends.",
          "Sunday, 6pm: a proper dinner, the same easy one most weeks.",
          "Sunday, 7:30pm: one thing to look forward to, like a series he only watches on Sundays.",
          "Sunday, 9:30pm: clothes and bag ready, phone on charge away from the bed, no work email.",
        ],
      },
    ],
    steps: [
      {
        title: "Name what you're dreading",
        body: "Write one line: \"I'm worried about...\". A specific worry, like a Monday meeting, is easier to plan for than a general sense of dread.",
      },
      {
        title: "Plan Monday on Friday",
        body: "Before you finish for the week, list Monday's first few tasks. Sunday-you then has nothing to sort out.",
      },
      {
        title: "Fill Sunday evening",
        body: "Plan something you enjoy for the time the dread usually arrives, so it isn't empty space.",
      },
      {
        title: "Get outside earlier in the day",
        body: "A walk or some exercise on Sunday afternoon can take the edge off the evening.",
      },
      {
        title: "Keep work email closed",
        body: "Checking \"just to be ready\" usually brings Monday into Sunday evening.",
      },
      {
        title: "Watch for patterns",
        body: "If the dread is there every week and growing, it may be about the job itself, and worth talking through with someone.",
      },
    ],
    avoid: [
      "Checking work email on Sunday night to feel prepared.",
      "Staying up late to make the weekend last longer.",
      "Using alcohol to take the edge off; the NHS advises against relying on it to cope with stress.",
    ],
    nura:
      "Nura can check in on Sunday afternoon or Friday after work, at the time you choose, in the app, on WhatsApp or with a short call. It asks what's on your mind for the week ahead, remembers your answers, and keeps a simple Care plan, so you can see whether Sundays are getting easier or whether something specific keeps coming up. " +
      NOT_THERAPY,
    faqs: [
      {
        q: "Why do I get anxious on Sunday nights?",
        a: "Often it's the gap between a free weekend and the demands of Monday coming back into view. If it's every week and getting worse, it can be a sign of ongoing stress at work.",
      },
      {
        q: "Are the Sunday scaries normal?",
        a: "Many people feel low or uneasy as the weekend ends. The NHS reminds us that most people feel stressed at some point and that support is available.",
      },
      {
        q: "When are the Sunday scaries a sign of something more?",
        a: "If the dread spreads through the week, affects your sleep, or you're struggling to cope, the NHS says you can refer yourself to NHS talking therapies or call NHS 111 if you need help urgently.",
      },
    ],
    sources: [SRC_GET_HELP, SRC.stress, SRC.urgentMentalHealth],
    related: ["signs-of-burnout-at-work", "how-to-switch-off-from-work", "breathing-exercises-for-stress", "bedtime-routine-for-adults"],
    media: media(
      IMG.describe,
      "On Nura's \"Tell Nura what's going on\" screen you can choose a starter like work stress or write it in your own words.",
    ),
    teaser: teaser(
      IMG.channels,
      "A Sunday check-in, where you already are",
      "Pick a time on Sunday or Friday and choose how Nura reaches you: in the app, on WhatsApp or with a short call.",
      "Start free with Nura",
      "check_in",
    ),
  },
  {
    slug: "how-to-stop-working-late",
    category: "work-wellbeing",
    question: "How to stop working late",
    title: "How to stop working late",
    description:
      "Stop working late without falling behind: find where your evenings go, set a hard stop, and a two-week plan to bring your finish time back.",
    answer:
      "To stop working late, pick a realistic finish time and protect it like a meeting, find out what's really pushing you past it (meetings, unclear priorities, the quiet hour you save for real work), and fix that one cause first. Start with two or three on-time evenings a week rather than all five.",
    why:
      "Working late rarely starts as a decision. It's one more email, a call that overruns, or the feeling that the evening is the only time you can concentrate. Over time it becomes normal, and your evenings, sleep and relationships pay for it. Simply promising yourself to leave on time doesn't hold because whatever caused the overrun is still there.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS 10 stress busters page puts it plainly: \"Many of us work long hours, meaning we often do not spend enough time doing things we really enjoy.\" Its suggestion: \"You could try setting aside a couple of nights a week for some quality \"me time\" away from work.\"",
          "That's a good starting target: not every night, just a couple you protect.",
        ],
      },
      {
        heading: "A two-week plan to bring your finish time back",
        paras: ["Take Sam, 31, who'd been finishing around 8pm most nights:"],
        list: [
          "Week 1, Monday to Friday: no changes, just note the finish time each day and what kept her there. Three of five overruns came from afternoon meetings.",
          "Week 1, Friday: she blocked 4pm to 5:30pm as focus time and chose Tuesday and Thursday as on-time nights.",
          "Week 2, Tuesday and Thursday: laptop shut at 6pm, gym class booked at 6:30pm so leaving had a reason.",
          "Week 2, Friday: she compared the two weeks and asked her manager to move one regular late meeting earlier.",
        ],
      },
    ],
    steps: [
      {
        title: "Track a normal week",
        body: "Write down when you actually finish and what kept you there. Look for the cause that keeps coming up.",
      },
      {
        title: "Choose a realistic finish time",
        body: "Not your ideal, just one you can hit. You can bring it earlier later.",
      },
      {
        title: "Protect focus time in the day",
        body: "If evenings are the only time you concentrate, block an hour or two in the day for that work.",
      },
      {
        title: "Book something after work",
        body: "A class, dinner with a friend, a call. A reason to leave makes leaving easier.",
      },
      {
        title: "Start with two nights",
        body: "Pick two on-time evenings a week. Once they hold, add a third.",
      },
      {
        title: "Talk about the cause",
        body: "If the overrun comes from late meetings or too much work, raise that specific thing with your manager.",
      },
    ],
    avoid: [
      "Promising yourself you'll leave on time every day from Monday.",
      "Leaving on time but carrying on from the sofa.",
      "Keeping the evening as your only focus time, which guarantees you'll stay late.",
    ],
    nura:
      "Nura can check in at your chosen finish time, in the app, on WhatsApp or with a short call, and ask whether you made it out on time. It remembers your answers and keeps a simple Care plan, so you can see your on-time nights adding up, and it shrinks the step on a hard week instead of making you feel bad. If you connect Apple Health or Health Connect, it can notice your sleep too (only the types you allow). " +
      NOT_THERAPY,
    faqs: [
      {
        q: "Is it bad to work late every night?",
        a: "Long hours squeeze out time for things the NHS links to mental wellbeing, such as being active and connecting with other people. If it's every night, it's worth finding out why and changing one thing.",
      },
      {
        q: "How do I stop working late without falling behind?",
        a: "Move your most important work earlier in the day, cut or shorten low-value tasks, and talk to your manager about what can wait.",
      },
      {
        q: "What if my job expects late hours?",
        a: "Start with what you can control, like a couple of protected evenings a week, and raise specific changes, such as meeting times, with your manager.",
      },
    ],
    sources: [SRC_TIPS, SRC.fiveSteps, SRC.stress],
    related: ["how-to-switch-off-from-work", "how-to-recover-from-burnout-while-still-working", "how-to-manage-stress-from-work", "bedtime-routine-for-adults"],
    media: media(
      IMG.chatSleep,
      "A real Nura conversation with a demo account: work has been non-stop, about five hours' sleep, and a kind reply to \"Another late one\".",
    ),
    teaser: CHECK_IN_TEASER,
  },
];
