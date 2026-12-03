import { SRC } from "../sources";
import type { Guide, GuideSource } from "../types";
import { CHECK_IN_TEASER, IMG, media, teaser } from "./media";

/**
 * Energy, mood, mindfulness, caffeine and water for people with a job.
 * Every quotation in a "What the NHS says" section was checked word for word against the live
 * nhs.uk page on 3 December 2026 (curl), and that page is in the guide's `sources`.
 */

const TIREDNESS: GuideSource = {
  label: "NHS: Tiredness and fatigue",
  url: "https://www.nhs.uk/symptoms/tiredness-and-fatigue/",
};

const FATIGUE_TIPS: GuideSource = {
  label: "NHS: Self-help tips to fight tiredness",
  url: "https://www.nhs.uk/live-well/sleep-and-tiredness/self-help-tips-to-fight-fatigue/",
};

const LOW_MOOD: GuideSource = {
  label: "NHS: Low mood, sadness and depression",
  url: "https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/low-mood-sadness-depression/",
};

const MINDFULNESS: GuideSource = {
  label: "NHS: Mindfulness",
  url: "https://www.nhs.uk/mental-health/self-help/tips-and-support/mindfulness/",
};

const NOT_THERAPY =
  "Nura is a wellbeing companion, not therapy or an emergency service. If you're struggling to cope or in crisis, the NHS lists where to get urgent help, and Samaritans are on 116 123 in the UK at any time (call or text 988 in the US).";

export const WORK_WELLBEING_C: Guide[] = [
  {
    slug: "why-am-i-always-tired",
    category: "work-wellbeing",
    question: "Why am I always tired and have no energy, even after sleeping?",
    title: "Why am I always tired, even after sleeping?",
    description:
      "The everyday reasons you're tired all the time, a real-looking day that shows where energy leaks, and when tiredness is worth a GP appointment.",
    answer:
      "Most constant tiredness comes from everyday things that stack up: short or irregular sleep, stress, skipped meals, little movement, and caffeine or alcohol that quietly spoil the sleep you do get. If you can't explain it and it's been going on for a few weeks or more, see a GP rather than guessing.",
    why:
      "Tiredness rarely has one neat cause. A late night on Monday, coffee to cope on Tuesday, a skipped lunch on Wednesday and a couple of drinks on Friday each look harmless, but together they keep you in a loop where you never quite catch up. \"Even after sleeping\" is the clue: hours in bed aren't the same as rested sleep, and a weekend lie-in can push your body clock later so Monday feels worse. Stress is tiring in its own right, too, even on days you barely move.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS page on tiredness starts by reassuring you: \"It's normal to feel tired sometimes.\" It is also clear about when to stop self-managing: \"if you cannot explain why you're tired and it's been going on for a while and not getting any better, it may be a sign of a medical condition.\"",
          "It suggests seeing a GP if you've been tired for a few weeks and aren't sure why, if it affects your daily life, or if you feel tired and have other symptoms such as weight loss or mood changes. Don't try to work out the cause yourself from a list online; a GP can.",
        ],
      },
      {
        heading: "Worked example: where a tired day actually leaks energy",
        paras: [
          "Here's a made-up but very ordinary weekday for someone who says they sleep \"about seven hours\" and still feel flat:",
        ],
        list: [
          "11:45pm: asleep after scrolling in bed; alarm at 6:45am, snoozed twice.",
          "8:30am: coffee instead of breakfast; feels fine for a while.",
          "1:30pm: lunch at the desk, eaten in ten minutes.",
          "3:00pm: the crash. Second coffee and something sweet.",
          "7:30pm: too tired to go for the walk they'd planned; a glass of wine to unwind.",
          "11:30pm: wide awake again, so back to the phone.",
        ],
      },
      {
        heading: "What the example shows",
        paras: [
          "None of these is dramatic. But the late caffeine and the wine both make sleep lighter, the snoozed alarm means the wake time wanders, and the 3pm dip is partly a long gap without proper food. Fixing one link (say, a fixed wake time and an afternoon walk instead of the second coffee) usually does more than trying to fix all six.",
        ],
      },
    ],
    steps: [
      {
        title: "Keep a three-day tiredness log",
        body: "Note when you slept and woke, what you ate and drank and when, and the times you felt flattest. Patterns show up quickly on paper.",
      },
      {
        title: "Fix your wake-up time first",
        body: "The NHS suggests sticking to the same sleep times and aiming for 6 to 9 hours. A steady wake time is the easiest half to control.",
      },
      {
        title: "Eat regularly",
        body: "The NHS suggests regular meals and healthy snacks every 3 to 4 hours rather than one big meal, to keep energy steadier.",
      },
      {
        title: "Move a little, even when tired",
        body: "The NHS says even a single 15-minute walk can give you an energy boost. A walk at your usual slump time is a good test.",
      },
      {
        title: "Move caffeine and alcohol earlier or lower",
        body: "Both can make sleep lighter. Try a cut-off time for coffee and a few alcohol-free evenings, and see how mornings feel.",
      },
      {
        title: "Book a GP appointment if it isn't lifting",
        body: "If you've been tired for a few weeks and don't know why, or it's affecting daily life, see a GP.",
      },
    ],
    avoid: [
      "Using more coffee to fix tiredness that coffee may be making worse.",
      "Long weekend lie-ins to \"catch up\", which shift your body clock.",
      "Changing everything at once, then giving up when it doesn't stick.",
      "Self-diagnosing from symptom lists instead of seeing a GP.",
    ],
    nura:
      "Nura can help you find the pattern. Tell it you're always tired and what your days look like, and it keeps a simple Care plan and checks in at the times you choose, in the app, on WhatsApp or with a short call, asking how you slept and how your energy is, and remembering the answers so you can see what changes. If you connect Apple Health or Health Connect, it can read a daily sleep and steps summary (only the types you allow). If a week goes badly, it shrinks the step rather than piling on. Nura doesn't diagnose; if tiredness keeps going, see your GP.",
    faqs: [
      {
        q: "Why am I tired even after 8 hours of sleep?",
        a: "Time in bed isn't the same as good sleep. Alcohol, late caffeine, an irregular wake time and stress can all leave you tired despite the hours. If it continues for a few weeks with no clear reason, see a GP.",
      },
      {
        q: "When should I see a GP about tiredness?",
        a: "The NHS suggests a GP if you've felt tired for a few weeks and aren't sure why, if it affects your daily life, or if you have other symptoms such as weight loss or mood changes.",
      },
      {
        q: "Can stress make you physically tired?",
        a: "Yes. The NHS lists stress among the common causes of tiredness, and its self-help advice says stress uses up a lot of energy.",
      },
    ],
    sources: [TIREDNESS, FATIGUE_TIPS, SRC.sleep],
    related: ["caffeine-and-sleep", "how-to-fix-your-sleep-schedule", "how-to-improve-low-mood-and-energy", "signs-of-burnout-at-work"],
    media: media(
      IMG.chatSleep,
      "A real Nura conversation with a demo account: non-stop work, about five hours' sleep, and a check-in Nura scheduled to follow up.",
    ),
    teaser: CHECK_IN_TEASER,
  },
  {
    slug: "how-to-improve-low-mood-and-energy",
    category: "work-wellbeing",
    question: "How to improve low mood and energy",
    title: "How to improve low mood and energy",
    description:
      "Small, doable steps for a flat patch: what the NHS suggests, a sample week of tiny targets, and when it's time to talk to a GP.",
    answer:
      "Start small: get some daylight and movement, eat regular meals, keep a steady sleep time, and talk to someone you trust about how you're feeling. A low mood often lifts after a few days or weeks; if it lasts more than 2 weeks or you're struggling to cope, see a GP.",
    why:
      "Low mood and low energy feed each other. You feel flat, so you do less; doing less means less daylight, movement and contact with people, which keeps you flat. The usual advice (exercise, see friends, eat well) can feel impossible when everything takes effort, and big plans made on a good evening tend to collapse the next morning. That's why the steps here are deliberately tiny. If anything here feels out of reach because you're struggling to cope, that's a reason to get support now, not to try harder alone.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS is reassuring about how common this is: \"A low mood often gets better after a few days or weeks.\" It also says: \"It's usually possible to improve a low mood by making small changes in your life.\"",
          "Its suggestions include talking about your feelings, regular exercise, a healthy diet with regular meals, and mindfulness. It advises against trying to do everything at once: set small targets you can easily achieve. And it suggests seeing a GP if you've had a low mood for more than 2 weeks, you're struggling to cope, or what you're trying isn't helping.",
        ],
      },
      {
        heading: "Worked example: a week of small targets",
        paras: [
          "This is a sample for someone working full time who's been feeling flat. Each target is small on purpose, so a bad day still counts:",
        ],
        list: [
          "Monday: step outside for ten minutes before or after work.",
          "Tuesday: eat lunch away from the desk.",
          "Wednesday: send one message to a friend, even just \"how are you?\"",
          "Thursday: phone on charge outside the bedroom; same bedtime as Wednesday.",
          "Friday: a short walk instead of an extra drink to unwind.",
          "Weekend: one thing you used to enjoy, for half an hour.",
        ],
      },
    ],
    steps: [
      {
        title: "Name what's weighing on you",
        body: "Work pressure, money, relationships, health or loss can all bring mood down. Sometimes there's no obvious reason, and that's OK too.",
      },
      {
        title: "Tell one person",
        body: "A friend, family member or someone at work. The NHS suggests talking about your feelings; it doesn't have to be a big conversation.",
      },
      {
        title: "Pick one tiny daily target",
        body: "Something you can do even on a bad day: a short walk, a proper lunch, a set bedtime. Tick it off.",
      },
      {
        title: "Get some movement and daylight",
        body: "The NHS says regular exercise may improve your mood and help you sleep better. Start well below what you think you should do.",
      },
      {
        title: "Keep meals regular",
        body: "Regular meals help keep energy levels stable, which makes everything else slightly easier.",
      },
      {
        title: "Know when to get more help",
        body: "If low mood lasts more than 2 weeks, you're struggling to cope, or nothing is helping, see a GP. If you're 18 or over, you can also refer yourself to NHS talking therapies without a GP.",
      },
    ],
    avoid: [
      "A big self-improvement plan you'll abandon by Wednesday.",
      "Using alcohol, smoking or gambling to lift your mood; the NHS says these can make things worse.",
      "Telling yourself you're the only one who feels like this.",
      "Waiting it out for months without talking to anyone.",
    ],
    nura:
      "Nura can keep the small steps going on the days you wouldn't remember them. Tell it how you've been feeling and one thing you want to try, and it keeps a simple Care plan and checks in at the times you choose, in the app, on WhatsApp or with a short call. It remembers how each day went, and on a hard week it shrinks the step instead of adding more. If you mention thoughts of self-harm or immediate danger, it tells you to contact emergency or crisis services straight away. It doesn't diagnose. " +
      NOT_THERAPY,
    faqs: [
      {
        q: "How long does low mood usually last?",
        a: "The NHS says a low mood often gets better after a few days or weeks. If it lasts more than 2 weeks, see a GP.",
      },
      {
        q: "Why does low mood make me so tired?",
        a: "The NHS notes that a low mood can make you feel tired or cause problems sleeping. Gentle movement, regular meals and a steady sleep time are good places to start.",
      },
      {
        q: "What if I feel I can't cope?",
        a: "Get help now. The NHS lists where to get urgent help for mental health, and Samaritans are available on 116 123 at any time in the UK.",
      },
    ],
    sources: [LOW_MOOD, SRC.urgentMentalHealth, SRC.fiveSteps],
    related: ["why-am-i-always-tired", "mindfulness-for-beginners", "signs-of-burnout-at-work", "how-to-get-motivated-to-exercise-again"],
    media: media(
      IMG.describe,
      "Nura's \"Tell Nura what's going on\" screen: pick a starter like feeling overwhelmed, or write it in your own words.",
    ),
    teaser: teaser(
      IMG.goals,
      "One small step, checked on kindly",
      "Choose stress or emotional wellbeing, or energy, and tell Nura the one thing you'll try. It checks in at a time you pick and shrinks the step on a hard week.",
      "Start free with Nura",
      "check_in",
    ),
  },
  {
    slug: "mindfulness-for-beginners",
    category: "work-wellbeing",
    question: "Mindfulness for beginners",
    title: "Mindfulness for beginners: a simple start",
    description:
      "What mindfulness actually is, a 3-minute first exercise written out step by step, and how to fit it into a working day without an app.",
    answer:
      "Mindfulness means paying attention to what's happening right now, in your body, your thoughts and the world around you, without trying to change it. Start with three minutes a day of noticing your breathing, and gently bring your attention back each time your mind wanders.",
    why:
      "Most beginners think they're doing it wrong because their mind won't go quiet. But a wandering mind isn't failure; noticing that it wandered and coming back is the actual practice. The other trap is treating it as one more thing on a long to-do list: a 20-minute session that never happens is worth less than three minutes that do. Tying it to something you already do, like the commute or the kettle, is what makes it stick.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS defines it simply: \"Mindfulness involves paying attention to what is going on inside and outside ourselves, moment by moment.\"",
          "For anyone whose head fills with thoughts as soon as they stop, it says that \"mindfulness is not about making these thoughts go away, but rather about seeing them as mental events that come and go.\" It's also honest that it isn't for everyone: \"Many people find mindfulness helpful, but it's not right for everyone.\" If it makes you feel worse, stop.",
        ],
      },
      {
        heading: "Worked example: your first 3-minute exercise",
        paras: ["Sit somewhere you won't be interrupted, set a 3-minute timer, and go through this once:"],
        list: [
          "Minute 1: notice where you are. Feel your feet on the floor and your weight in the chair. Name three sounds you can hear.",
          "Minute 2: notice your breathing without changing it. Where do you feel it most: nose, chest or belly? When a thought pulls you away, silently say \"thinking\" and come back to the breath.",
          "Minute 3: widen your attention to your whole body. Notice any tension in your jaw, shoulders or hands, just as information.",
          "Afterwards: one honest sentence about how that felt. \"Restless\" is a perfectly good answer.",
        ],
      },
    ],
    steps: [
      {
        title: "Choose a fixed moment",
        body: "The NHS suggests picking a regular time, such as a morning journey to work or a walk at lunchtime. Same moment each day.",
      },
      {
        title: "Start with three minutes",
        body: "Short enough that you'll do it on a busy day. Lengthen it only once it's a habit.",
      },
      {
        title: "Use your senses as an anchor",
        body: "Breath, sounds, the feel of your feet, the taste of your coffee. Something physical to return to.",
      },
      {
        title: "Name thoughts, don't fight them",
        body: "The NHS mentions silently naming them, such as \"This is anxiety\". It puts a little space between you and the thought.",
      },
      {
        title: "Try it on the move",
        body: "Some people find a busy mind easier to manage while walking or doing gentle yoga than sitting still.",
      },
    ],
    avoid: [
      "Waiting for your mind to go blank before it \"counts\".",
      "Starting with long sessions you won't keep up.",
      "Only trying it in the middle of a stressful moment, before it's familiar.",
      "Pushing on if it consistently makes you feel worse.",
    ],
    nura:
      "Nura can be the reminder that turns three minutes into a habit. Tell it when you want to practise, for example on the train or after lunch, and it checks in at that time, in the app, on WhatsApp or with a short call, asking whether you managed it and how it felt. It remembers your answers and keeps the habit in a simple Care plan, and if a busy week gets in the way it shrinks the step rather than nagging. It's a companion, not a meditation teacher or therapy.",
    faqs: [
      {
        q: "How long should a beginner practise mindfulness?",
        a: "There's no rule. A few minutes a day that you actually do is a better start than a long session you skip. Build up once it feels routine.",
      },
      {
        q: "Is mindfulness the same as meditation?",
        a: "Not quite. The NHS describes mindfulness meditation as one formal practice, but you can also be mindful in daily life, such as noticing your food or the air as you walk.",
      },
      {
        q: "What if I can't stop thinking?",
        a: "That's normal. The NHS says mindfulness isn't about making thoughts go away but seeing them as mental events that come and go.",
      },
    ],
    sources: [MINDFULNESS, SRC.fiveSteps, SRC.stress],
    related: ["breathing-exercises-for-stress", "how-to-stop-overthinking-at-night", "how-to-improve-low-mood-and-energy", "how-to-manage-stress-from-work"],
    media: media(
      IMG.todayCard,
      "Nura's Today screen with a check-in card for unwinding after a nonstop day, ready to do, message about or reschedule.",
    ),
    teaser: CHECK_IN_TEASER,
  },
  {
    slug: "caffeine-and-sleep",
    category: "work-wellbeing",
    question: "Caffeine and sleep: how does it affect sleep quality?",
    title: "Caffeine and sleep: when to stop drinking it",
    description:
      "How caffeine affects your sleep, how to work out your own cut-off time from NHS advice, and how to cut down without the headaches.",
    answer:
      "Caffeine keeps you alert, but it can disrupt your sleep and leave you more tired the next day. The NHS says its effects can last up to 7 hours, so if you're struggling to sleep, keep coffee, tea, cola and energy drinks to earlier in the day.",
    why:
      "Caffeine is easy to underestimate because you can often fall asleep after an evening coffee, so it feels like it doesn't affect you. But sleep can still be lighter, and the next day you reach for more caffeine to get going. It also hides in places people forget: tea, cola, energy drinks and some painkillers. For people with a job, the afternoon coffee is often the one that matters most, because it's drunk to get through a slump, not for the taste.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS self-help page on tiredness explains the trade-off: \"Caffeine is a stimulant which means it makes you feel more awake. But it can also disrupt your usual sleep rhythms, leading to problems sleeping and then daytime tiredness.\"",
          "On timing it says: \"The effects of caffeine on the body can last up to 7 hours, so you may want to avoid it in the evening if you are having trouble sleeping.\" And if you want to cut out caffeine completely, it points to advice to reduce gradually, because stopping suddenly can lead to insomnia and headaches.",
        ],
      },
      {
        heading: "Worked example: finding your own cut-off time",
        paras: [
          "Take someone who's usually asleep around 11pm. Counting back the NHS's \"up to 7 hours\" puts their last caffeinated drink at about 4pm. Their current day looks like this:",
        ],
        list: [
          "8am: coffee at home. Fine.",
          "11am: tea at work. Fine.",
          "3:30pm: large coffee for the afternoon slump. Just inside the line.",
          "6pm: cola with dinner. Over the line, and easy to forget it has caffeine.",
        ],
      },
      {
        heading: "What they changed",
        paras: [
          "They swapped the dinner cola for a caffeine-free drink and replaced the 3:30pm coffee with a decaf and a ten-minute walk two days a week, then compared those nights. Testing one swap at a time makes it clear whether caffeine was actually the problem.",
        ],
      },
    ],
    steps: [
      {
        title: "List everything with caffeine",
        body: "Coffee, tea, fizzy drinks, energy drinks, and some painkillers and herbal remedies, as the NHS notes. Check labels.",
      },
      {
        title: "Set a cut-off time",
        body: "Work back from your usual sleep time. The NHS says effects can last up to 7 hours, so start there.",
      },
      {
        title: "Swap the afternoon drink first",
        body: "Decaf, a caffeine-free tea or water. Keep the ritual of the break; change what's in the cup.",
      },
      {
        title: "Cut down gradually",
        body: "If you're reducing overall, go slowly. Stopping suddenly can bring headaches and trouble sleeping.",
      },
      {
        title: "Compare a week of nights",
        body: "Note how you slept and how you felt the next morning, before and after the change.",
      },
    ],
    avoid: [
      "Going cold turkey on a heavy habit and blaming the headache on something else.",
      "Forgetting cola, energy drinks and strong tea count too.",
      "Using an evening coffee to push through late work, then wondering why sleep is light.",
      "Judging the change after one night.",
    ],
    nura:
      "Nura can help you test a caffeine change properly. Tell it your cut-off time and what you're swapping, and it checks in at the times you choose, in the app, on WhatsApp or with a short call, asking how you slept and how the afternoon went. It remembers your answers, so after a week or two you can see whether the change made a difference. If you connect Apple Health or Health Connect, it can read a daily sleep summary (only the types you allow). It doesn't diagnose sleep problems; if poor sleep keeps going, talk to your GP.",
    faqs: [
      {
        q: "How long before bed should I stop caffeine?",
        a: "The NHS says caffeine's effects can last up to 7 hours, so if you're having trouble sleeping, it's worth avoiding it in the evening. Work back from your usual sleep time.",
      },
      {
        q: "Does caffeine affect sleep quality even if I fall asleep fine?",
        a: "It can. The NHS says caffeine can disrupt your usual sleep rhythms, leading to problems sleeping and then daytime tiredness.",
      },
      {
        q: "Should I quit caffeine completely?",
        a: "You don't have to. If you do want to cut it out, the NHS points to advice to reduce gradually, since stopping suddenly can lead to insomnia and headaches.",
      },
    ],
    sources: [FATIGUE_TIPS, SRC.insomnia, SRC.water],
    related: ["why-am-i-always-tired", "alcohol-and-sleep", "how-to-wind-down-before-bed", "how-to-fix-your-sleep-schedule"],
    media: media(
      IMG.chatSleep,
      "A real Nura conversation with a demo account about short sleep after a non-stop week, with a check-in scheduled for later.",
    ),
    teaser: CHECK_IN_TEASER,
  },
  {
    slug: "how-to-drink-more-water-throughout-the-day",
    category: "work-wellbeing",
    question: "How to drink more water throughout the day",
    title: "How to drink more water throughout the day",
    description:
      "Tie drinks to things you already do: a sample cue-based routine for a working day, what counts towards your fluids, and how to tell it's enough.",
    answer:
      "Link drinks to things you already do every day, like waking up, sitting down at your desk, each meal and the commute home, and keep a glass or bottle within reach. The NHS says most people should drink enough that their pee is a clear pale yellow, and the government guide is 6 to 8 cups or glasses of fluid a day.",
    why:
      "Hardly anyone decides not to drink water; they just forget. A busy day runs from meeting to meeting, the glass on the desk goes warm, and by evening you've had two coffees and not much else. Willpower doesn't fix forgetting. Cues do: linking a drink to something that already happens at roughly the same time every day. It helps that more counts than people think, so this isn't about forcing down plain water you don't enjoy.",
    sections: [
      {
        heading: "What the NHS says",
        paras: [
          "The NHS gives a simple check: \"Most people should aim to drink enough during the day so their pee is a clear pale yellow colour.\" It also notes that the government's Eatwell Guide suggests 6 to 8 cups or glasses of fluid a day, and that you may need more if you're in a hot environment, physically active for long periods, or ill.",
          "Plain water isn't the only thing that counts: \"Water, lower-fat milk and lower-sugar drinks, including tea and coffee, all count as part of your daily intake.\" Its tips include drinking regularly throughout the day and, if you don't like the taste of water, trying sparkling water or adding a slice of lemon or lime.",
        ],
      },
      {
        heading: "Worked example: a cue-based routine for a working day",
        paras: ["Each drink is tied to something that already happens, so there's nothing extra to remember:"],
        list: [
          "Cue: alarm goes off. A glass of water before the first coffee.",
          "Cue: laptop opens. Fill the bottle and put it next to the keyboard.",
          "Cue: lunch. A glass with the meal.",
          "Cue: the afternoon slump. A drink and a short walk to refill.",
          "Cue: getting home. A glass while dinner's on.",
        ],
      },
    ],
    steps: [
      {
        title: "Pick three cues you hit every day",
        body: "Waking up, a meal and arriving home are reliable. Start with three, not ten.",
      },
      {
        title: "Keep it in sight",
        body: "A glass or bottle on your desk or in your bag gets drunk. One in a cupboard doesn't.",
      },
      {
        title: "Make it something you like",
        body: "Sparkling water, a slice of lemon or lime, or tea all count, as the NHS points out.",
      },
      {
        title: "Use the colour check",
        body: "Clear pale yellow pee is the NHS's simple sign you're drinking enough. No app maths needed.",
      },
      {
        title: "Drink more on hot or active days",
        body: "After sweating from exercise or when it's hot, drink extra. Water is the best way to replace lost fluids.",
      },
    ],
    avoid: [
      "Forcing down large amounts at once to \"catch up\" at the end of the day.",
      "Relying on sugary drinks; the NHS suggests swapping them for diet or no-added-sugar versions.",
      "Setting hourly phone alarms you'll quickly start ignoring.",
      "Treating plain water as the only thing that counts.",
    ],
    nura:
      "Nura can check in on a new habit like this without becoming another alarm you swipe away. Tell it your cues, for example \"a glass when I get home\", and it asks once what that means for you and remembers. It checks in at the times you choose, in the app, on WhatsApp or with a short call, asks how the day went, and if you're having a hard week it shrinks the step instead of piling on.",
    faqs: [
      {
        q: "How much water should I drink a day?",
        a: "The NHS says the government recommends 6 to 8 cups or glasses of fluid a day, and that most people should drink enough that their pee is a clear pale yellow. You may need more if it's hot, you're active for long periods, or you're ill.",
      },
      {
        q: "Do tea and coffee count towards my water intake?",
        a: "Yes. The NHS says water, lower-fat milk and lower-sugar drinks, including tea and coffee, all count.",
      },
      {
        q: "Can drinking water help with tiredness?",
        a: "Sometimes. The NHS self-help advice on tiredness says you may feel tired simply because you're mildly dehydrated.",
      },
    ],
    sources: [SRC.water, FATIGUE_TIPS],
    related: ["how-to-build-a-morning-routine-that-sticks", "how-to-stay-consistent-with-healthy-habits", "why-am-i-always-tired", "how-to-sit-less-at-work"],
    media: media(
      IMG.channels,
      "Nura's setup screen for how check-ins reach you: in the app, on WhatsApp, or as a short phone call.",
    ),
    teaser: CHECK_IN_TEASER,
  },
];
