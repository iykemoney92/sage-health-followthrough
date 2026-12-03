import { SRC } from "../sources";
import type { Guide, GuideSource } from "../types";
import { CHECK_IN_TEASER, IMG, TRY_LINK, media, teaser } from "./media";

/**
 * Sleep questions from people with jobs: winding down, overthinking, night shifts, 3am wakings,
 * how much sleep, alcohol. Every quotation below was checked word for word against the live
 * nhs.uk page on 3 December 2026.
 */

const FALL_ASLEEP: GuideSource = {
  label: "NHS Every Mind Matters: How to fall asleep faster and sleep better",
  url: "https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/how-to-fall-asleep-faster-and-sleep-better/",
};

const CUTTING_DOWN_ALCOHOL: GuideSource = {
  label: "NHS: Tips on cutting down on alcohol",
  url: "https://www.nhs.uk/live-well/alcohol-advice/tips-on-cutting-down-alcohol/",
};

const FIGHT_TIREDNESS: GuideSource = {
  label: "NHS: Self-help tips to fight tiredness",
  url: "https://www.nhs.uk/live-well/sleep-and-tiredness/self-help-tips-to-fight-fatigue/",
};

export const WORK_WELLBEING_A: Guide[] = [
  {
    slug: "how-to-wind-down-before-bed",
    category: "work-wellbeing",
    question: "How to wind down before bed (even without your phone)",
    title: "How to wind down before bed, without your phone",
    description:
      "A 60-minute wind-down plan with real times, what to do with your hands instead of scrolling, and a 15-minute version for late nights.",
    answer:
      "Give yourself about an hour before bed with the lights low and your phone charging out of reach, and fill it with two or three calm things you repeat every night, such as a shower, writing tomorrow's list and reading. The repetition matters more than the activities: it tells your body the day is over.",
    why:
      "For most people with a job, the evening doesn't end; it just stops when the last message or episode does. The phone is the hard part because it is also your alarm, your torch and your way to switch off, so \"no screens\" feels like losing the one thing that relaxes you. Winding down works better when you replace the phone with something specific, rather than just removing it and lying there with a busy head.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS Every Mind Matters advice on sleeping better puts it plainly: \"A calm bedtime routine can help you prepare for sleep.\"",
          "On phones, the same page says: \"Try not to use phones, tablets or computers for an hour before bed.\" It suggests reading, breathing exercises, calming music or a podcast instead.",
        ],
      },
      {
        heading: "Worked example: a weeknight wind-down for a 7am alarm",
        paras: [
          "Priya works in marketing and used to scroll in bed until midnight. This is the plan she settled on, aiming to be asleep around 11pm. Move every time to fit your own alarm.",
        ],
        list: [
          "9:55pm: an alarm called \"wind down\". Phone goes on charge in the kitchen; an old-fashioned alarm clock goes by the bed.",
          "10:00pm: main lights off, one lamp on. Tidy the next day's bag so the morning feels handled.",
          "10:10pm: hot shower, pyjamas, teeth.",
          "10:25pm: three lines on paper: tomorrow's first task, anything still bugging her, one good thing from today.",
          "10:30pm: a paper book or a podcast on a speaker in the other room, not on the phone in her hand.",
          "11:00pm: bed when sleepy. On a late night she skips straight to the shower and the three lines, which takes 15 minutes.",
        ],
      },
    ],
    steps: [
      {
        title: "Set a start time, not a bedtime",
        body: "An alarm that says \"start winding down\" is easier to obey than a rule about when to be asleep.",
      },
      {
        title: "Move the phone, don't just ban it",
        body: "Charge it in another room. If it's your alarm, a cheap alarm clock removes the excuse to keep it by the bed.",
      },
      {
        title: "Dim the lights",
        body: "Switch to a lamp. It's a simple signal that the evening has changed gear.",
      },
      {
        title: "Give your hands something to do",
        body: "A paper book, a puzzle, stretching, folding laundry. Most scrolling is about having something to hold.",
      },
      {
        title: "Empty your head onto paper",
        body: "Tomorrow's first job and any loose worries, written down, so you aren't rehearsing them in bed.",
      },
      {
        title: "Keep the same order every night",
        body: "Same steps, same sequence. After a week or two it starts to feel automatic.",
      },
    ],
    avoid: [
      "Answering \"one last\" work message in bed: it restarts the day.",
      "Swapping social media for a different app and calling it winding down.",
      "Building a ten-step routine you'll drop by Thursday.",
      "Waiting until you're exhausted to start, so the routine never happens.",
    ],
    nura:
      "Nura can be the wind-down cue and the check-in the next morning. Tell it the routine you're trying and when, and it checks in at that time, in the app, on WhatsApp or with a short call, then asks how you slept and remembers the answer, so you can see which nights work. If a busy week knocks you off, it shrinks the step rather than piling on. If you connect Apple Health or Health Connect, it can read a daily sleep summary (only the types you allow).",
    faqs: [
      {
        q: "How long before bed should I wind down?",
        a: "Around an hour is a good target, and the NHS suggests no phones, tablets or computers for that last hour. If you only have 15 minutes, a short routine done every night still helps.",
      },
      {
        q: "What can I do before bed instead of using my phone?",
        a: "Read a paper book, listen to music or a podcast from a speaker, stretch, take a shower or bath, write tomorrow's list, or try a breathing exercise. Pick two or three and keep them.",
      },
      {
        q: "Is watching TV before bed a good way to wind down?",
        a: "The NHS insomnia advice is not to watch TV or use devices like smartphones right before bed. If TV is part of your evening, finish it before the wind-down starts.",
      },
    ],
    sources: [FALL_ASLEEP, SRC.insomnia],
    related: ["how-to-stop-overthinking-at-night", "bedtime-routine-for-adults", "how-to-switch-off-from-work", "how-much-sleep-do-i-need"],
    media: media(
      IMG.todayCard,
      "Nura's Today screen with a real check-in card, \"Unwinding after nonstop work\", asking how tonight's wind-down is going.",
      TRY_LINK,
    ),
    teaser: CHECK_IN_TEASER,
  },
  {
    slug: "how-to-stop-overthinking-at-night",
    category: "work-wellbeing",
    question: "How to stop overthinking at night when you're trying to sleep",
    title: "How to stop overthinking at night",
    description:
      "Why your brain gets loud at bedtime, a worked example of a 10-minute worry list, and what to do when a thought loops at 1am.",
    answer:
      "Deal with your thoughts before bed instead of in it: about an hour before sleep, write down what's on your mind and the next step for each, then do something calm. If a thought keeps looping once you're in bed, get up, jot it down and go back when you feel sleepy rather than arguing with it in the dark.",
    why:
      "During the day there's always something to do next, so worries wait in the queue. Lying down in a quiet room is often the first time your mind has nothing else to chew on, so everything you parked comes back at once. Trying hard to stop thinking makes you more alert, and checking your phone for a distraction usually feeds the loop with more to think about.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "NHS Every Mind Matters explains why worry and sleep clash: \"When you feel stressed or anxious, your body may feel more alert.\"",
          "Its practical suggestion is simple: \"If you often worry in bed, try making a list of things you need to do the next day before you go to sleep.\"",
        ],
      },
      {
        heading: "Worked example: Tom's 10-minute worry list",
        paras: [
          "Tom leads a small team and kept replaying meetings at 1am. At 10pm he now spends ten minutes with a notebook and splits every thought into \"can do something\" and \"can't do anything tonight\". A typical page:",
        ],
        list: [
          "\"Did I sound harsh in the 1:1?\" Next step: message Sam at 9:30 to check in. Done for tonight.",
          "\"The report isn't finished.\" Next step: first hour tomorrow, phone on Do Not Disturb.",
          "\"Rent's going up.\" Next step: Saturday, look at the budget. Nothing to do at 1am.",
          "\"What if the reorg affects me?\" Can't act on it yet. Written down so it doesn't have to be remembered.",
        ],
      },
    ],
    steps: [
      {
        title: "Book a worry slot before bed",
        body: "Ten minutes, notebook, early in the evening or at the start of your wind-down. Not in bed.",
      },
      {
        title: "Give each thought a next step or a label",
        body: "Either a small action and when you'll do it, or \"can't act on this tonight\". Both let your brain stop holding it.",
      },
      {
        title: "Close the laptop and the inbox",
        body: "Checking work email late gives your mind fresh material right before you need it to slow down.",
      },
      {
        title: "Use something to focus on",
        body: "Slow breathing, a podcast you've heard before, or counting breaths gives your attention somewhere neutral to go.",
      },
      {
        title: "If it loops, get up",
        body: "Write the thought on the pad by your bed, or move to another room for a calm activity, and come back when sleepy.",
      },
    ],
    avoid: [
      "Telling yourself to stop thinking, which keeps you on guard.",
      "Scrolling for a distraction, which adds new things to think about.",
      "Solving tomorrow's problems in full at midnight.",
      "Clock-watching and counting how few hours are left.",
    ],
    nura:
      "Nura can hold the list for you. Tell it what's been looping, in your own words, and it keeps a simple Care plan with the next step and checks in at a time you choose, in the app, on WhatsApp or with a short call, then remembers what you said so tomorrow starts where tonight left off. On a hard week it shrinks the step instead of adding more. It doesn't diagnose; if worry is stopping you sleeping for months, the NHS suggests speaking to a GP.",
    faqs: [
      {
        q: "Why do I overthink more at night?",
        a: "There's less to distract you, and stress keeps your body alert. Thoughts you postponed during a busy day tend to arrive when the room goes quiet.",
      },
      {
        q: "Does writing worries down really help?",
        a: "The NHS suggests it: writing a list of things to do the next day before sleep can help clear your mind. It works best with a next step next to each item.",
      },
      {
        q: "What should I do if I'm still awake and thinking?",
        a: "The NHS suggests not forcing sleep. If you're still awake after around 20 minutes, get up, do something relaxing somewhere comfortable, and go back to bed when sleepy.",
      },
    ],
    sources: [SRC.sleep, FALL_ASLEEP],
    related: ["how-to-wind-down-before-bed", "how-to-stop-waking-up-at-3am", "breathing-exercises-for-stress", "how-to-manage-stress-from-work"],
    media: media(
      IMG.describe,
      "Nura's \"Tell Nura what's going on\" screen, where you can describe what's keeping you up in your own words.",
      TRY_LINK,
    ),
    teaser: teaser(
      IMG.chatSleep,
      "Put the loop somewhere that remembers",
      "Tell Nura what's on your mind and when you want to hear from it. It keeps the next step in a simple Care plan and checks in at the time you choose.",
      "Start free with Nura",
      "check_in",
    ),
  },
  {
    slug: "sleep-tips-for-night-shift-workers",
    category: "work-wellbeing",
    question: "Sleep tips for night shift workers",
    title: "Sleep tips for night shift workers",
    description:
      "How to sleep in the day after a night shift, with a three-night rota plan, a dark-room checklist and how to switch back on days off.",
    answer:
      "Treat your daytime sleep like a night: go home and sleep soon after the shift, in a room that's dark, quiet and cool, with your phone silenced and the people you live with warned off. Keep roughly the same sleep window across a run of nights, and avoid caffeine late in the shift so it isn't still working when you get into bed.",
    why:
      "Night shifts ask you to sleep while the world is awake: daylight, deliveries, school runs, messages. The drive home in daylight wakes you up just when you need to wind down, and a run of nights followed by days off means switching your sleep twice a week. Many shift workers end up with short, broken daytime sleep and then try to catch up all at once.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS lists shift work among the common causes of insomnia, and Every Mind Matters says: \"Shift work, travel, illness or other changes to your routine can affect your sleep pattern.\"",
          "One line from the NHS insomnia page matters most after a night shift: \"do not drive when you feel sleepy\".",
        ],
      },
      {
        heading: "Worked example: a run of three nights",
        paras: [
          "Sam works three 8pm to 8am shifts in a warehouse, then has four days off. This is the plan that stopped the week falling apart:",
        ],
        list: [
          "Day before the first night: normal night's sleep, an easy lie-in, a quiet afternoon.",
          "During shifts: last coffee early in the shift; a proper meal at the start, lighter food overnight.",
          "Going home: sunglasses on, no detours, no driving if he's struggling to stay awake.",
          "9am to about 4pm: sleep. Blackout blind, earplugs, phone on Do Not Disturb, a note on the door for deliveries.",
          "Late afternoon: get up, get outside, eat, see someone before the next shift.",
          "After the last night: a shorter sleep in the morning, then up in the afternoon so he's tired enough for a normal bedtime.",
        ],
      },
    ],
    steps: [
      {
        title: "Go to sleep soon after the shift",
        body: "Errands and screens on the way home push sleep later and make it shorter. Save them for when you get up.",
      },
      {
        title: "Make the room properly dark",
        body: "Blackout blinds or curtains, an eye mask, and anything that glows covered or turned away.",
      },
      {
        title: "Block out daytime noise",
        body: "Earplugs or steady background sound, phone silenced, and a word with the people you live with about your sleep hours.",
      },
      {
        title: "Time your caffeine",
        body: "Have it early in the shift, not in the last few hours, so it isn't still keeping you up at home.",
      },
      {
        title: "Keep a regular sleep window on runs of nights",
        body: "Sleeping at roughly the same times each day of the run is easier than a different pattern every day.",
      },
      {
        title: "Plan the switch back",
        body: "On your first day off, keep the morning sleep short so you're ready for bed at night.",
      },
    ],
    avoid: [
      "Driving home when you're struggling to keep your eyes open.",
      "Staying up all day after the last shift to \"reset\", then crashing.",
      "A thin curtain and a phone on full volume by the bed.",
      "Using alcohol to get to sleep after a shift.",
    ],
    nura:
      "Nura checks in at the times you choose, which matters when your evening is someone else's morning. Tell it your rota in your own words and it can check in when you finish, in the app, on WhatsApp or with a short call, asking how your sleep went and remembering the answer across a run of nights. If you connect Apple Health or Health Connect, it can read a daily sleep summary (only the types you allow). It doesn't diagnose; if poor sleep keeps going, talk to a GP.",
    faqs: [
      {
        q: "How do night shift workers sleep during the day?",
        a: "Mostly by making the day feel like night: a dark, quiet, cool room, a phone on silent, people at home who know not to disturb you, and going to bed soon after the shift.",
      },
      {
        q: "Should I stay up all day after my last night shift?",
        a: "Many people find a shorter sleep in the morning, then getting up in the afternoon, is easier than staying awake all day. Aim to be tired enough for a normal bedtime.",
      },
      {
        q: "Is it safe to drive home after a night shift?",
        a: "Not if you feel sleepy. The NHS advice is not to drive when you feel sleepy, so take a break or use another way home on those days.",
      },
    ],
    sources: [SRC.sleep, SRC.insomnia],
    related: ["how-much-sleep-do-i-need", "how-to-fix-your-sleep-schedule", "caffeine-and-sleep", "why-am-i-always-tired"],
    media: media(
      IMG.channels,
      "Choosing how Nura's check-ins reach you: in the app, on WhatsApp, or as a short phone call, at times that fit your shifts.",
    ),
    teaser: CHECK_IN_TEASER,
  },
  {
    slug: "how-to-stop-waking-up-at-3am",
    category: "work-wellbeing",
    question: "How to stop waking up at 3am every night",
    title: "How to stop waking up at 3am every night",
    description:
      "What to do in the first 20 minutes after a 3am wake-up, a minute-by-minute example, and the daytime changes that make it less likely.",
    answer:
      "When you wake at 3am, don't check the time or your phone, and don't fight to get back to sleep; rest calmly, and if you're still awake after about 20 minutes, get up and do something quiet until you feel sleepy. To make it less frequent, look at what happens earlier: stress, alcohol, a warm or noisy room, and an irregular wake time.",
    why:
      "Waking briefly in the night is normal; it's the staying awake that hurts. At 3am the house is silent, there's nothing to distract you, and a stressed mind fills the gap. Checking the clock starts the maths of how few hours are left, which wakes you up further. After a few nights, you start expecting it, and that expectation keeps the pattern going.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "Waking up early and not being able to get back to sleep is one of the signs of insomnia the NHS lists. Its Every Mind Matters advice for those moments: \"If you're lying awake and unable to sleep, try not to force it.\"",
          "And if that doesn't work: \"But if you're still awake after around 20 minutes, get up and sit somewhere comfortable.\"",
        ],
      },
      {
        heading: "Worked example: one 3am waking, handled differently",
        paras: [
          "Jess, a 29-year-old teacher, used to grab her phone at every 3am waking. Here's the version she now follows:",
        ],
        list: [
          "3:04am: awake. Doesn't look at the clock (it's turned to the wall) or the phone (charging outside the room).",
          "3:05am: slow breathing, attention on her feet and hands, no attempt to \"make\" sleep happen.",
          "Roughly 20 minutes later, still awake: gets up, sits on the sofa with a lamp and a paper book.",
          "A worry about Monday arrives: writes it on the pad on the arm of the sofa.",
          "Eyes heavy: back to bed. Same alarm time in the morning, however the night went.",
        ],
      },
    ],
    steps: [
      {
        title: "Hide the clock",
        body: "Turn it away and keep the phone out of reach. Knowing it's 3:12 never helps.",
      },
      {
        title: "Rest without trying",
        body: "Lying calmly in the dark still counts as rest. Pressure to sleep is what keeps you awake.",
      },
      {
        title: "Get up if it isn't working",
        body: "After about 20 minutes, go somewhere comfortable with low light and do something dull until sleepy.",
      },
      {
        title: "Keep a pad nearby",
        body: "If a worry shows up, write it down so you don't have to keep rehearsing it.",
      },
      {
        title: "Check the evening before",
        body: "Alcohol, late caffeine, a hot or noisy room and a heavy late meal can all make night-time waking more likely.",
      },
      {
        title: "Same wake-up time, every day",
        body: "Don't sleep in to make up for it. A steady wake time builds proper sleepiness for the next night.",
      },
    ],
    avoid: [
      "Checking your phone \"just for a second\".",
      "Lying there for hours, getting more frustrated.",
      "A nightcap to help you sleep through, which can make the second half of the night worse.",
      "Long lie-ins or naps to catch up.",
    ],
    nura:
      "Nura can help you spot the pattern instead of just enduring it. Choose a morning check-in, in the app, on WhatsApp or with a short call, and tell it how the night went; it remembers, so you can see whether the 3am wakings line up with late drinks, stressful days or work deadlines. If you connect Apple Health or Health Connect, it can read a daily sleep summary (only the types you allow). It doesn't diagnose; if this has gone on for months, the NHS suggests seeing a GP.",
    faqs: [
      {
        q: "Why do I wake up at 3am every night?",
        a: "There are many possible reasons. The NHS lists stress, anxiety, noise, a room that's too hot or cold, and alcohol, caffeine or nicotine among common causes of poor sleep.",
      },
      {
        q: "Should I get up if I wake at 3am?",
        a: "If you're still awake after around 20 minutes, the NHS suggests getting up, sitting somewhere comfortable and doing something relaxing until you feel sleepy.",
      },
      {
        q: "Will a drink help me sleep through the night?",
        a: "The NHS says alcohol can make you feel sleepy at first but can lead to poor sleep later in the night, so it tends to work against you.",
      },
    ],
    sources: [FALL_ASLEEP, SRC.insomnia, SRC.sleep],
    related: ["how-to-stop-overthinking-at-night", "alcohol-and-sleep", "how-to-wind-down-before-bed", "how-to-fix-your-sleep-schedule"],
    media: media(
      IMG.chatSleep,
      "A real Nura conversation with a demo account: short sleep after a non-stop week, a Care plan, and a check-in Nura scheduled.",
    ),
    teaser: CHECK_IN_TEASER,
  },
  {
    slug: "how-much-sleep-do-i-need",
    category: "work-wellbeing",
    question: "How much sleep do I need?",
    title: "How much sleep do I need?",
    description:
      "The NHS range for adults, how to tell if you're getting enough, and a two-week test to find the amount that works for you.",
    answer:
      "Most healthy adults need around 7 to 9 hours of sleep a night, according to the NHS, but the exact amount varies. The best check is how you feel: if you wake refreshed, have energy for the day and can concentrate, you're probably getting enough.",
    why:
      "A number is easy to look up and hard to apply. Your weekday sleep may be cut short by an early commute while weekends swing the other way, so your average hides the problem. Some people sleep 8 hours but wake tired because the sleep is broken, and others feel fine on slightly less. Working out your own need means paying attention to how you feel, not just the hours.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "From NHS Every Mind Matters: \"Most healthy adults need around 7 to 9 hours of sleep a night, although the exact amount can be different for each person.\"",
          "The NHS insomnia page gives the simplest test: \"You probably do not get enough sleep if you're constantly tired during the day.\"",
        ],
      },
      {
        heading: "Worked example: Dan's two-week test",
        paras: [
          "Dan, 34, works in IT support and wasn't sure whether he was short of sleep or just busy. He tried this:",
        ],
        list: [
          "Week one, no changes: weeknights in bed past midnight, up at 6:45am; long lie-ins at the weekend. Mid-afternoon slump most days, irritable by Thursday.",
          "Week two, one fixed rule: up at 6:45am every day, weekends included, and in bed when sleepy, which crept earlier as the week went on.",
          "Each morning he noted two things: roughly how long he slept, and a 1 to 5 for how alert he felt by 3pm.",
          "By the end of week two his best afternoons came after the longer nights, so that became his target, set by how he felt rather than by a chart.",
        ],
      },
    ],
    steps: [
      {
        title: "Start with the NHS range",
        body: "Use 7 to 9 hours as the starting point, not a strict rule.",
      },
      {
        title: "Fix your wake-up time",
        body: "Keep it the same every day for two weeks so your sleep can settle into its natural length.",
      },
      {
        title: "Go to bed when sleepy",
        body: "Let bedtime find its own level within your target range rather than forcing an early night.",
      },
      {
        title: "Rate your days, not just your nights",
        body: "Note how refreshed you felt on waking and how alert you were in the afternoon.",
      },
      {
        title: "Adjust in small steps",
        body: "If you're still tired, move bedtime a little earlier for a week and compare how your days feel.",
      },
    ],
    avoid: [
      "Copying someone who says they \"only need 5 hours\".",
      "Judging by weekends, when lie-ins inflate the average.",
      "Counting hours in bed instead of hours asleep.",
      "Ignoring daytime tiredness because the number looks fine.",
    ],
    nura:
      "Nura can keep the two-week test going for you. Tell it your wake-up time and what you're trying, and it checks in at a time you choose, in the app, on WhatsApp or with a short call, asking how you slept and how the day felt, and remembering both. If you connect Apple Health or Health Connect, it can read a daily sleep summary (only the types you allow), so check-ins can mention your sleep without you typing it. It doesn't diagnose; if you're always tired however long you sleep, a GP can help.",
    faqs: [
      {
        q: "Is 6 hours of sleep enough?",
        a: "The NHS says most healthy adults need around 7 to 9 hours, though it varies. If you're constantly tired during the day, you probably aren't getting enough.",
      },
      {
        q: "Can I catch up on sleep at the weekend?",
        a: "Long lie-ins tend to make Monday harder. The NHS advice for poor sleep is to get up at the same time every day and not sleep in after a bad night.",
      },
      {
        q: "Why am I tired after 8 hours of sleep?",
        a: "Broken sleep, alcohol, stress and other factors can leave you tired even after a full night. If it keeps happening, the NHS suggests speaking to a GP.",
      },
    ],
    sources: [SRC.sleep, SRC.insomnia],
    related: ["why-am-i-always-tired", "how-to-fix-your-sleep-schedule", "sleep-tips-for-night-shift-workers", "how-to-wind-down-before-bed"],
    media: media(
      IMG.goals,
      "Nura's first screen, where you choose what you want help with: sleep and routine, stress, energy, movement and habits, or work stress.",
      TRY_LINK,
    ),
    teaser: teaser(
      IMG.todayCard,
      "Find your number with a morning check-in",
      "Tell Nura your wake-up time. It asks how you slept and how the day felt, at a time you choose, and remembers the answers so you can see what works.",
      "Start free with Nura",
      "check_in",
    ),
  },
  {
    slug: "alcohol-and-sleep",
    category: "work-wellbeing",
    question: "Alcohol and sleep: does drinking affect sleep quality?",
    title: "Alcohol and sleep: how drinking affects your rest",
    description:
      "Why a drink makes you sleepy but leaves you tired, two Friday nights compared, and small changes that protect your sleep without quitting.",
    answer:
      "Yes. Alcohol can help you fall asleep faster, but the NHS says it disrupts your sleep patterns and stops you sleeping deeply, so you wake less rested. Drinking less, eating first, alternating with water and finishing well before bed all help.",
    why:
      "The first effect of a drink is the one you notice: you feel relaxed and drowsy, so it seems to help. The cost comes later, in a lighter, more broken second half of the night that you may not remember. For people with busy jobs, after-work drinks and a glass of wine to switch off are often part of the routine, so the link to tired mornings is easy to miss.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS page on cutting down on alcohol says: \"Although it can help some people fall asleep quickly, it can disrupt your sleep patterns and stop you sleeping deeply.\"",
          "NHS Every Mind Matters puts it another way: \"It can make you feel sleepy at first, but it can lead to poor sleep later in the night.\"",
        ],
      },
      {
        heading: "Worked example: two Friday nights compared",
        paras: [
          "Alex, 27, works in sales and usually goes for drinks after work on Fridays. Same pub, same friends, two different nights:",
        ],
        list: [
          "Night one: straight to the bar at 6pm, no food until a takeaway at 10:30pm, last drink close to midnight, bed soon after. Wakes around 4am, dozes, and feels flat all Saturday.",
          "Night two: a proper meal before going out, a limit decided in advance, a soft drink or water between rounds, last drink earlier, then home and an hour to wind down.",
          "What changed on night two was planning and timing, not giving up the evening. Saturday felt noticeably better.",
        ],
      },
    ],
    steps: [
      {
        title: "Decide your limit before you start",
        body: "The NHS suggests making a plan for how much you'll drink before you begin.",
      },
      {
        title: "Eat first",
        body: "Have something to eat and a glass of water before you drink.",
      },
      {
        title: "Alternate with water or soft drinks",
        body: "It slows the pace without making you sit out a round.",
      },
      {
        title: "Leave a gap before bed",
        body: "The NHS insomnia advice is not to drink alcohol in the 6 hours before going to bed.",
      },
      {
        title: "Have drink-free days",
        body: "The NHS suggests several drink-free days each week. Notice how you sleep on those nights.",
      },
    ],
    avoid: [
      "Using a nightcap as a sleep aid.",
      "Drinking on an empty stomach after work.",
      "Lying in until midday to recover, which shifts your whole weekend later.",
      "Judging the night by how fast you fell asleep rather than how you felt the next day.",
    ],
    nura:
      "Nura can help you see the link for yourself. Tell it what you're trying, such as two drink-free weeknights, and it checks in at a time you choose, in the app, on WhatsApp or with a short call, asking how you slept and remembering the answer, so you can compare nights. If you connect Apple Health or Health Connect, it can read a daily sleep summary (only the types you allow). If you're finding it hard to cut down, a GP can help.",
    faqs: [
      {
        q: "Does alcohol help you sleep?",
        a: "It can help some people fall asleep quickly, but the NHS says it disrupts sleep patterns and stops you sleeping deeply, so you tend to wake less rested.",
      },
      {
        q: "How long before bed should I stop drinking?",
        a: "The NHS insomnia advice is not to drink alcohol at least 6 hours before going to bed.",
      },
      {
        q: "Why am I tired after drinking even if I slept 8 hours?",
        a: "The NHS says you sleep less deeply after drinking alcohol, and that the next day you'll be tired even if you sleep a full 8 hours.",
      },
      {
        q: "How much alcohol is low risk?",
        a: "The NHS advises not regularly drinking more than 14 units a week, spread over 3 or more days if you do drink that much.",
      },
    ],
    sources: [
      CUTTING_DOWN_ALCOHOL,
      SRC.sleep,
      SRC.insomnia,
      FIGHT_TIREDNESS,
      {
        label: "NHS: The risks of drinking too much",
        url: "https://www.nhs.uk/live-well/alcohol-advice/the-risks-of-drinking-too-much/",
      },
    ],
    related: ["how-to-stop-waking-up-at-3am", "caffeine-and-sleep", "why-am-i-always-tired", "how-much-sleep-do-i-need"],
    media: media(
      IMG.todayCard,
      "Nura's Today screen: a real check-in card about unwinding after nonstop work, with Do check-in, Message Nura and Reschedule.",
    ),
    teaser: CHECK_IN_TEASER,
  },
];
