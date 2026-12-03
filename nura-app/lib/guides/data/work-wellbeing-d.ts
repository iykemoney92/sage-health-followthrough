import type { Guide, GuideSource } from "../types";
import { SRC } from "../sources";
import { CHECK_IN_TEASER, IMG, media, teaser } from "./media";

/** Movement and fitness habits for people with a job: getting going again, running, steps, mornings, sitting. */

const ADULT_ACTIVITY: GuideSource = {
  label: "NHS: Physical activity guidelines for adults aged 19 to 64",
  url: "https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/",
};

const EXERCISE_BENEFITS: GuideSource = {
  label: "NHS: Benefits of exercise",
  url: "https://www.nhs.uk/live-well/exercise/exercise-health-benefits/",
};

const COUCH_TO_5K: GuideSource = {
  label: "NHS Better Health: Get running with Couch to 5K",
  url: "https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/",
};

const WALKING: GuideSource = {
  label: "NHS: Walking for health",
  url: "https://www.nhs.uk/live-well/exercise/walking-for-health/",
};

export const WORK_WELLBEING_D: Guide[] = [
  {
    slug: "how-to-get-motivated-to-exercise-again",
    category: "work-wellbeing",
    question: "How to get motivated to exercise again",
    title: "How to get motivated to exercise again",
    description:
      "Fell out of the exercise habit? Why coming back is harder than starting, a real two-week comeback, and the restart mistakes that stall people.",
    answer:
      "Don't wait to feel motivated: pick a session so small it feels almost too easy, give it a fixed slot in your week, and do it even on days you don't feel like it. For most people motivation comes back after a few sessions, not before them.",
    why:
      "You usually stop for ordinary reasons: a new job, an injury, a run of late nights, winter. Coming back is harder than starting for the first time, because you measure yourself against the fitter person you used to be, and the gap feels like failure. So the comeback gets planned at your old level, it hurts or doesn't fit the week, and you stop again. Waiting for the right feeling doesn't help either; that feeling mostly shows up once you're already moving.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS physical activity guidelines start simply: \"Adults should do some type of physical activity every day.\" On the benefits of exercise page, it adds: \"Research also shows that physical activity can boost self-esteem, mood, sleep quality and energy, as well as reducing your risk of stress.\"",
          "The full guideline is at least 150 minutes of moderate activity a week, plus strengthening activities on at least 2 days. You don't have to start there. If you haven't exercised for some time or have a health condition, the NHS suggests speaking to your GP first.",
        ],
      },
      {
        heading: "Example: a two-week comeback after three months off",
        paras: [
          "Sam used to go to the gym three times a week before a new role took over. Instead of booking a full week of classes, Sam wrote down two fixed slots: Tuesday and Thursday at 6pm, straight from work, before going home. Week one was a 20-minute brisk walk in those slots, and nothing else counted as \"behind\".",
          "In week two, Thursday became 20 minutes of bodyweight exercises at home. A bad Tuesday became the minimum version: 10 minutes round the block. Sam ticked off sessions, not distances or weights, and only added a third slot once both had happened for two weeks running.",
        ],
      },
    ],
    steps: [
      {
        title: "Restart well below your old level",
        body: "Aim for something you could do on a tired day. Finishing easily is the point; it makes the next session likelier.",
      },
      {
        title: "Give it a fixed slot",
        body: "Tie it to something that already happens, like leaving work or the school run, rather than \"sometime this week\".",
      },
      {
        title: "Decide your bad-day minimum now",
        body: "Ten minutes of walking still counts. Deciding it in advance stops one rough day ending the comeback.",
      },
      {
        title: "Pick movement you don't dread",
        body: "Walking, dancing, swimming, a five-a-side game. The best restart is the one you'll repeat.",
      },
      {
        title: "Count sessions, not performance",
        body: "For the first few weeks, the only score is whether you turned up.",
      },
      {
        title: "Have someone ask how it went",
        body: "A friend, a group or a check-in. Being asked turns a private intention into something you report back on.",
      },
    ],
    avoid: [
      "Restarting at the weights, distances or class schedule you managed before the break.",
      "Waiting for Monday, the new month or January.",
      "Buying new kit or a programme as a stand-in for actually going.",
      "Doubling up after a missed session to \"make up for it\".",
    ],
    nura:
      "Nura can be the check-in that notices when you've drifted. Tell it what you're getting back to and when, including routine times like \"after work\" (it asks once what that means for you and remembers), and it checks in at the times you choose, in the app, on WhatsApp or with a short call. It asks how it went rather than just pinging you, remembers your answers, and if you're having a hard week it shrinks the step instead of piling on. It doesn't write training plans or track workouts; it helps you keep turning up.",
    faqs: [
      {
        q: "Why have I lost all motivation to exercise?",
        a: "Often it's tiredness, a busy patch or comparing yourself with how fit you used to be. Starting smaller than feels worthwhile usually helps more than waiting for motivation to return.",
      },
      {
        q: "Should I exercise when I don't feel like it?",
        a: "If you're well, doing your small minimum anyway is how the habit rebuilds. If you're ill, injured or exhausted, rest, and speak to your GP if something isn't right.",
      },
      {
        q: "How long does it take to get fitness back?",
        a: "It varies with how long you stopped and what you're returning to. Judge the first weeks by how many sessions you did, not by how fit you feel.",
      },
    ],
    sources: [ADULT_ACTIVITY, EXERCISE_BENEFITS],
    related: [
      "how-to-start-running-as-a-beginner",
      "how-to-stay-consistent-with-healthy-habits",
      "how-to-build-a-new-health-habit",
      "how-many-steps-a-day-is-healthy",
    ],
    media: media(
      IMG.goals,
      "Nura's first screen: you choose what you want help with, including energy, movement and habits.",
    ),
    teaser: CHECK_IN_TEASER,
  },
  {
    slug: "how-to-start-running-as-a-beginner",
    category: "work-wellbeing",
    question: "How to start running as a beginner",
    title: "How to start running as a beginner",
    description:
      "Start running from scratch with run-walk intervals, three runs a week and rest days between, plus a first week planned around a desk job.",
    answer:
      "Start with run-walk intervals rather than trying to run non-stop: short bursts of easy running with walking in between, three times a week, with a rest day between runs. Go slowly enough to talk, and add a little more running each week.",
    why:
      "Most new runners go out too fast, get breathless within a couple of minutes and decide they're \"not a runner\". The other trap is enthusiasm: running every day in the first week, then aching legs and a stalled start. A desk job adds its own problem, because the only free time is early, late or at lunch, and a plan that doesn't name the slot rarely survives a busy week.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS Couch to 5K plan is built for absolute beginners. It explains: \"The plan has you running 3 times a week, with rest days in between and a fresh schedule to follow each week.\" And on how it starts: \"In the first week, you’ll start with 1 minute runs, followed by a 1 minute 30 second walk, going at a pace that feels right for you.\"",
          "The plan is designed to take 9 weeks, and the NHS says you can take longer if that works better for you. If you haven't exercised for some time or have a health condition, it suggests speaking to your GP first.",
        ],
      },
      {
        heading: "Example: a first running week for a desk worker",
        paras: ["Three short runs, each with a day off after it, fitted around office hours:"],
        list: [
          "Monday: no run. Lay out kit and shoes by the door tonight.",
          "Tuesday, 7:00am: 5 minutes of brisk walking to warm up, then alternate 1 minute of easy running with 1 minute 30 seconds of walking for about 20 minutes, then walk home.",
          "Wednesday: rest. Take the stairs and walk at lunch if you like.",
          "Thursday, 12:30pm: the same run-walk session in a park near work, then a quick change before afternoon meetings.",
          "Friday: rest.",
          "Saturday, 9:00am: the same session again, ideally with a friend.",
          "Sunday: rest, and look back at the week. Did all three happen? If not, repeat the week before moving on.",
        ],
      },
    ],
    steps: [
      {
        title: "Use run-walk intervals",
        body: "Short runs with walking breaks let your legs and lungs adapt. Follow Couch to 5K or a similar beginner plan.",
      },
      {
        title: "Run slowly enough to talk",
        body: "If you can't say a sentence, slow down. Pace comes later.",
      },
      {
        title: "Book three runs, not seven",
        body: "Put three runs in your calendar with rest days between them, at times your job actually allows.",
      },
      {
        title: "Wear comfortable, supportive shoes",
        body: "You don't need expensive kit to begin, just shoes that are comfortable and don't rub.",
      },
      {
        title: "Warm up with brisk walking",
        body: "A few minutes of walking first makes the first running interval feel less of a shock.",
      },
      {
        title: "Repeat a week if you need to",
        body: "Doing a week twice is part of the plan, not a failure.",
      },
    ],
    avoid: [
      "Running as fast as you can until you have to stop.",
      "Running every day in the first week.",
      "Judging yourself by distance or pace in the early weeks.",
      "Pushing on through sharp or worsening pain instead of stopping and getting it checked.",
    ],
    nura:
      "Nura doesn't track your runs or make training plans; the Couch to 5K app does the coaching. What Nura can do is the part around the run. Tell it your run days and times, including routine times like \"after work\" (it asks once what that means for you and remembers), and it checks in in the app, on WhatsApp or with a short call, asks how the run went and remembers your answers. If you're having a hard week, it shrinks the step instead of piling on.",
    faqs: [
      {
        q: "How far should a beginner run?",
        a: "Think in minutes, not distance. Beginner plans like Couch to 5K start with 1-minute runs separated by walking.",
      },
      {
        q: "How often should I run when I'm starting out?",
        a: "Couch to 5K has you running 3 times a week, with rest days in between.",
      },
      {
        q: "Is it normal to find running really hard at first?",
        a: "Yes. Slowing down and using walk breaks makes it manageable. If you feel pain, dizziness or chest discomfort, stop and get advice from a GP or NHS 111.",
      },
    ],
    sources: [COUCH_TO_5K, ADULT_ACTIVITY],
    related: [
      "how-to-get-motivated-to-exercise-again",
      "how-to-build-a-morning-routine-that-sticks",
      "how-to-build-a-new-health-habit",
    ],
    media: media(
      IMG.todayCard,
      "Nura's Today screen: a check-in card you can do now, answer with a message or reschedule.",
    ),
    teaser: teaser(
      IMG.channels,
      "Someone to ask how the run went",
      "Tell Nura your run days, then choose how it checks in: in the app, on WhatsApp or with a short call. It remembers how each one went.",
      "Start free with Nura",
      "check_in",
    ),
  },
  {
    slug: "how-many-steps-a-day-is-healthy",
    category: "work-wellbeing",
    question: "How many steps a day is healthy?",
    title: "How many steps a day is healthy?",
    description:
      "The NHS doesn't set a daily step target. Here's what it does recommend, how to turn it into a working week, and whether 10,000 steps matters.",
    answer:
      "There's no official NHS daily step target. What the NHS recommends for adults is at least 150 minutes of moderate activity a week, such as brisk walking, plus strengthening activities on 2 days and less time sitting, so more steps than you take now, at a brisk pace, is the useful aim.",
    why:
      "Step counts are easy to see on a phone or watch, so a single round number like 10,000 has become the default goal. It's a popular figure, not an NHS guideline. A fixed number can mislead both ways: a slow 10,000 on a busy shopping day isn't the same as a brisk walk, and someone starting at 2,000 may give up on a target that feels impossible. The NHS measures activity in minutes and effort, not steps.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS walking page is clear that you don't need marathon sessions: \"You do not have to walk for hours.\" It also explains what counts as brisk: \"A brisk walk is about 3 miles an hour, which is faster than a stroll.\"",
          "A brisk walk is moderate activity, which counts towards the 150 minutes a week in the adult guidelines. A simple test: you can still talk, but you can't sing the words to a song.",
        ],
      },
      {
        heading: "Example: turning 150 minutes into a working week",
        paras: ["Instead of chasing a step number, plan brisk minutes:"],
        list: [
          "Monday to Friday: a 20-minute brisk walk at lunch, or 10 minutes each way on part of the commute. That's 100 minutes.",
          "Saturday: a 25-minute brisk walk with a friend or to the shops.",
          "Sunday: another 25 minutes, perhaps somewhere new. Weekly total: 150 minutes.",
          "Two evenings: 15 minutes of bodyweight strength exercises, for the strengthening part of the guideline.",
        ],
      },
    ],
    steps: [
      {
        title: "Find your baseline",
        body: "Look at your usual daily steps for a week on your phone or watch. That's your starting point, not a score.",
      },
      {
        title: "Add a little at a time",
        body: "The NHS suggests building up walking gradually if you're not very active. A few hundred more steps a day is progress.",
      },
      {
        title: "Make some of it brisk",
        body: "Pick one walk a day where you go fast enough that singing would be hard.",
      },
      {
        title: "Build walking into journeys",
        body: "Get off a stop early, leave the car for short trips, walk after dinner.",
      },
      {
        title: "Add strength twice a week",
        body: "Walking alone doesn't cover the guideline's strengthening activities on at least 2 days a week.",
      },
    ],
    avoid: [
      "Treating 10,000 steps as pass or fail.",
      "Counting slow pottering as the same as a brisk walk.",
      "Saving all your walking for the weekend.",
      "Forgetting that hours of sitting still matter, even on a high-step day.",
    ],
    nura:
      "Nura won't set you a step target. If you choose to connect Apple Health or Health Connect, it can read your daily steps (only the types you allow), so check-ins can notice how your walking is going. Tell it the walk you're adding and when, and it checks in at the times you choose, in the app, on WhatsApp or with a short call, remembers your answers, and shrinks the step on a hard week.",
    faqs: [
      {
        q: "Do I need to walk 10,000 steps a day?",
        a: "No. The NHS doesn't set a step target. Its guideline is at least 150 minutes of moderate activity a week, and brisk walking counts.",
      },
      {
        q: "How many steps is 150 minutes of walking?",
        a: "It depends on your pace and stride, so there's no single answer. Time spent walking briskly is what the NHS guideline measures.",
      },
      {
        q: "Is walking enough exercise?",
        a: "Brisk walking covers the aerobic part of the guideline. The NHS also recommends strengthening activities on at least 2 days a week.",
      },
      {
        q: "Do steps at work count?",
        a: "Every step counts towards moving more and sitting less. For the 150 minutes, what counts is walking briskly enough to raise your heart rate, such as a purposeful walk at lunch rather than a few trips to the printer.",
      },
    ],
    sources: [WALKING, ADULT_ACTIVITY],
    related: [
      "how-to-sit-less-at-work",
      "how-to-get-motivated-to-exercise-again",
      "how-to-stay-consistent-with-healthy-habits",
    ],
    media: media(
      IMG.describe,
      "Tell Nura what's going on in your own words, or start from a suggestion like a habit that sticks.",
    ),
    teaser: CHECK_IN_TEASER,
  },
  {
    slug: "how-to-build-a-morning-routine-that-sticks",
    category: "work-wellbeing",
    question: "How to build a morning routine that actually sticks",
    title: "How to build a morning routine that sticks",
    description:
      "A morning routine that survives real workdays: anchor it to a fixed wake time, chain a few steps, prep the night before, and keep a 5-minute version.",
    answer:
      "Anchor your routine to a wake-up time you keep every day, choose two or three steps that take 20 minutes or less, and do them in the same order. Set things up the night before, and keep a 5-minute version for rushed mornings so you never skip it completely.",
    why:
      "Most morning routines are copied from someone with a different life: up at 5am, journal, cold shower, workout, meditation. It lasts a few days, then one late night or early meeting breaks it, and it's gone. Mornings are also where the night before shows up; if bedtime drifts later, a new routine is fighting your body clock. A routine sticks when it's short, starts at the same time and has a fallback for bad days.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "NHS Every Mind Matters links a steady morning to sleep: \"Try to go to bed and wake up at around the same time each day, and give yourself time to relax before bed.\" It also suggests mornings for exercise: \"However, the NHS advises avoiding exercise in the 4 hours before bed, so try to be active in the morning or early afternoon instead.\"",
        ],
      },
      {
        heading: "Example: a 20-minute weekday morning",
        paras: ["For someone who leaves for work at 7:45am. Swap the times, keep the order:"],
        list: [
          "7:00am: alarm on the other side of the room. Get up, open the curtains.",
          "7:02am: a glass of water, left out on the counter last night.",
          "7:05am: a 10-minute brisk walk round the block, or gentle stretches if it's pouring.",
          "7:15am: shower and dress (clothes chosen the night before).",
          "7:20am: one line on paper: the one thing that matters most today. Then breakfast.",
          "Rushed version: curtains, water, the one line. Under 5 minutes.",
        ],
      },
    ],
    steps: [
      {
        title: "Fix the wake-up time first",
        body: "Same time every day, weekends included. The routine hangs off this, not off how you feel.",
      },
      {
        title: "Choose two or three steps",
        body: "Pick ones that make the day better for you, such as light, water, a short walk. Leave the rest for later.",
      },
      {
        title: "Chain them in one order",
        body: "Each step becomes the cue for the next, so there's less to decide while you're half awake.",
      },
      {
        title: "Set up the night before",
        body: "Clothes out, trainers by the door, glass by the tap. Remove every small reason to skip.",
      },
      {
        title: "Keep a 5-minute version",
        body: "On a rushed morning, do the short version. Keeping the chain unbroken matters more than doing it all.",
      },
      {
        title: "Protect the night before",
        body: "If you're going to bed later and later, fix that first; mornings follow evenings.",
      },
    ],
    avoid: [
      "Copying a 5am routine built for someone else's job and sleep.",
      "Starting with eight steps on day one.",
      "Scrolling your phone in bed before you're up.",
      "Long weekend lie-ins that reset your body clock.",
    ],
    nura:
      "Nura can check in at a time you choose, in the app, on WhatsApp or with a short call, and ask how this morning's routine went. It remembers your answers so the next check-in follows on, and if a stressful week knocks you off, it shrinks the step rather than piling on. If you connect Apple Health or Health Connect, it can read a daily sleep summary (only the types you allow), which helps when a late night is behind a bad morning.",
    faqs: [
      {
        q: "How long does it take for a morning routine to stick?",
        a: "It varies from person to person. A short routine done most days, with a fallback version, tends to last longer than an ambitious one.",
      },
      {
        q: "Should I exercise in the morning?",
        a: "It's a good slot if it suits you. NHS sleep advice is to avoid exercise in the 4 hours before bed, so mornings or early afternoons work well.",
      },
      {
        q: "What if I'm not a morning person?",
        a: "Keep the routine very short, fix your wake time first and look at your bedtime. Many people who feel they aren't morning people are short on sleep.",
      },
    ],
    sources: [SRC.sleep, SRC.insomnia],
    related: [
      "how-to-fix-your-sleep-schedule",
      "how-to-build-a-new-health-habit",
      "how-to-start-running-as-a-beginner",
      "how-to-stay-consistent-with-healthy-habits",
    ],
    media: media(
      IMG.chatSleep,
      "A real Nura conversation with a demo account: non-stop work, about five hours' sleep, and a check-in Nura scheduled.",
    ),
    teaser: CHECK_IN_TEASER,
  },
  {
    slug: "how-to-sit-less-at-work",
    category: "work-wellbeing",
    question: "How to sit less at work",
    title: "How to sit less at work",
    description:
      "Desk job? Practical ways to break up sitting at work and at home, a full workday with movement built in, and why the gym alone doesn't cancel it out.",
    answer:
      "Break up long stretches at your desk by tying movement to things you already do: stand for phone calls, walk to talk to colleagues, take lunch away from your desk and walk part of your commute. Short, regular breaks across the day count, as well as exercise before or after work.",
    why:
      "Sitting at work doesn't feel like a choice; the job happens at a desk, meetings run back to back, and hours pass without noticing. Working from home can be worse, because the walk to the station, the office kitchen and the meeting room all disappear. Many people assume an evening gym session makes up for it, but the NHS is clear that long periods of sitting matter on their own.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS benefits of exercise page notes: \"Research suggests that many adults spend more than 7 hours a day sitting down, at work, on transport or in their leisure time.\" And it adds: \"Crucially, you can hit your weekly activity target but still be at risk of ill health if you spend the rest of the time sitting or lying down.\"",
          "The adult guidelines ask you to reduce time spent sitting or lying down and to break up long periods of not moving with some activity.",
        ],
      },
      {
        heading: "Example: an office day with movement built in",
        paras: ["None of this needs a gym bag:"],
        list: [
          "8:30am: get off the bus one stop early and walk the rest.",
          "9:30am: stand up for the first call of the day.",
          "11:00am: refill your water at the kitchen furthest from your desk.",
          "12:30pm: lunch away from the desk, then a 10-minute walk outside.",
          "2:00pm: suggest a walking one-to-one instead of a meeting room.",
          "3:30pm: take the stairs to see a colleague rather than messaging.",
          "5:30pm working from home: a 10-minute \"fake commute\" walk to close the day.",
        ],
      },
    ],
    steps: [
      {
        title: "Pick a cue you can't miss",
        body: "Every call, every meeting, every time you finish a task: stand or move when it happens.",
      },
      {
        title: "Stand or walk for calls",
        body: "Phone and audio-only calls are the easiest time to get off your chair.",
      },
      {
        title: "Put things further away",
        body: "Water, printer, bin. Small distances add up to more breaks without planning them.",
      },
      {
        title: "Take lunch away from your desk",
        body: "Even a short walk outside splits the longest sitting block of the day.",
      },
      {
        title: "Use the commute",
        body: "Walk or cycle part of it. If you work from home, walk at the start and end of the day.",
      },
    ],
    avoid: [
      "Relying on an evening workout to cancel out a whole day of sitting.",
      "Standing completely still at a standing desk all day instead of moving.",
      "Hourly reminders you dismiss without getting up.",
      "Waiting for a quieter week to start.",
    ],
    nura:
      "Nura isn't a stand-up timer, but it can help a new habit like a lunchtime walk or a \"fake commute\" become normal. Tell it the habit and when, including routine times like \"after work\" (it asks once what that means for you and remembers), and it checks in daily or on weekdays, in the app, on WhatsApp or with a short call. If you connect Apple Health or Health Connect, it can read daily steps (only the types you allow).",
    faqs: [
      {
        q: "How long is too long to sit at work?",
        a: "The NHS doesn't give an exact limit. It advises reducing time spent sitting and breaking up long periods of not moving with some activity.",
      },
      {
        q: "Does going to the gym cancel out sitting all day?",
        a: "Not entirely. The NHS says you can hit your weekly activity target and still be at risk if you spend the rest of the time sitting or lying down.",
      },
      {
        q: "How can I sit less when working from home?",
        a: "Build in walks at the start and end of the day, take calls standing, and have lunch away from your desk.",
      },
    ],
    sources: [EXERCISE_BENEFITS, ADULT_ACTIVITY],
    related: [
      "how-many-steps-a-day-is-healthy",
      "how-to-manage-stress-from-work",
      "how-to-build-a-new-health-habit",
    ],
    media: media(
      IMG.channels,
      "Choose how Nura's check-ins reach you: in the app, on WhatsApp or as a short phone call.",
    ),
    teaser: teaser(
      IMG.goals,
      "Make the lunchtime walk a habit",
      "Pick movement and habits, tell Nura the walk you're adding and when, and it checks in at that time to ask how it went.",
      "Start free with Nura",
      "check_in",
    ),
  },
];
