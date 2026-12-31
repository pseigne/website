// The words of each film, one entry per scene.
import type { WindowId } from "../content";

/** The color of each project's block, and of the text on it. */
export const BLOCK_COLORS: Record<string, [color: string, ink: string]> = {
  "syllabus-analyzer": ["#0f6b66", "#ffffff"],
  "tiktok-song-duration": ["#2a4a86", "#ffffff"],
  "ncaa-performance-analysis": ["#c9e265", "#17171a"],
  "resource-allocation-model": ["#f4b83f", "#17171a"],
  "medieval-history-capstone": ["#5b2a6e", "#ffffff"],
};
type Scene = {
  /** Slugs of the projects to link to. */
  projects?: string[];
  title: string;
  text: string;
  when?: string;
  /** Hold the words back for a moment, so the picture is seen first. */
  beat?: boolean;
  /** More places to stop at while scrolling, before the next scene. */
  stops?: number;
  crest?: string;
  /** Another project to go to from here. */
  also?: { slug: string; image: string; name: string; text: string };
};
export const SCENES: Record<WindowId, Scene[]> = {
  songs: [
    {
      title: "Did TikTok make songs shorter?",
      text: "This is how long a hit song used to be. From 2004 to 2018, the songs on Billboard’s year end Hot 100 averaged 3 minutes and 52 seconds.",
    },
    {
      title: "Hits are now 35 seconds shorter",
      text: "TikTok launched in the U.S. in 2018. From 2019 to 2024, the average dropped to 3 minutes and 17 seconds.",
    },
    {
      title: "I checked 21 years of hits",
      text: "Each bar is the average length of that year’s top 100 songs, and the blue ones are after TikTok launched. I used 1,978 songs and got their lengths from Spotify.",
    },
    {
      title: "It isn’t a coincidence",
      text: "The white lines are the averages before and after TikTok launched. I ran a t-test on the two groups, and a gap this big would almost never happen by chance.",
    },
    {
      title: "It may not just be TikTok",
      text: "The blue line shows that songs were already getting shorter. They lost about 28 seconds between 2004 and 2017, before TikTok launched, so I can’t say it caused the whole drop.",
    },
  ],
  coder: [
    {
      title: "Your GitHub on one card",
      text: "Coder Cards looks at a sample of your code on GitHub and makes a card about how you work, like what time you code and which languages you use. This is my card for 2026.",
    },
    {
      when: "July",
      title: "I started with a sketch",
      text: "I drew the card by hand to work out what it should tell you, like which days you code, which languages you use and what kind of coder you are.",
    },
    {
      when: "July 22",
      title: "My first prototype",
      text: "I fed my sketch into Cursor and got this output. It was far from perfect, and certainly nobody would want to share something like this. But worst of all, it didn’t really tell you that much, especially at a glance.",
    },
    {
      when: "August",
      title: "Trying a grid",
      text: "This is the first version I showed the team. While a big improvement, it was still hard to read, and frankly a bit boring.",
    },
    {
      when: "September",
      title: "The card we launched",
      text: "I moved your profile to the middle and arranged the stats around it. While not perfect, I think it was a big improvement over the last one, but it still lacked customization and still read as a bit of a wall of text.",
    },
    {
      when: "Version 2",
      title: "I redesigned the tiles",
      text: "The numbers are bigger, there is less to read, and more of the tiles have a picture, like the laptop for work and life balance.",
    },
    {
      title: "Every tile I designed",
      beat: true,
      stops: 1,
      text: "Developers are particularly picky about what things look like. Ask any of them about Mac vs. PC to see what I mean. So I worked hard on making a bunch of different designs, working on a theming engine, and making the tiles resizable so every dev could make the card just how they liked.",
    },
    {
      title: "You can resize any tile",
      // One for each size the tile goes to.
      stops: 4,
      text: "Drag the corner and the tile redraws itself to fit. A small one shows the hour you code most, and a big one shows your whole day.",
    },
    {
      title: "You can change the theme",
      text: "Every tile on the card changes with it. Some of the themes come from code editors, like VS Code, and one looks like a terminal.",
    },
    {
      when: "December",
      title: "A card for 2026",
      text: "Inspired by the end of year Wrapped from various applications, we also launched a quick 2026 version of the card, along with a video recap.",
    },
  ],
  neon: [
    {
      when: "June",
      title: "Redesigning Neon’s website",
      text: "This is what the homepage looked like when I started at Neon.ai. It wasn’t designed for phones, and it didn’t show who Neon is as a company.",
    },
    {
      when: "Summer",
      title: "Deciding what to say first",
      text: "The old headline listed four products before you knew what Neon does. I changed it to one idea, which is that you own the AI instead of renting it.",
    },
    {
      title: "Deciding which pages it needs",
      // The products, and then what people build with them.
      stops: 1,
      text: "The old site had six main pages, and none of them were about a single product. I added a page for each product and for each thing people build with it.",
    },
    {
      title: "Explaining the products",
      text: "The old site used names like CCAI and “local bare-metal” that a new visitor wouldn’t know. Now each product starts with a verb and a plain sentence about what it does.",
    },
    {
      title: "Picking what to back it up with",
      // The facts, and then the projects.
      stops: 1,
      text: "The homepage now has facts that people can check, like the number of patents. The site also says which projects you can use today and which ones are still being built.",
    },
    {
      title: "Deciding how it should look",
      text: "Besides what is on the website, the question of how it should look came up. Each demo had its own logo, gradients and fonts, and it just needed to be standardized for the brand.",
    },
    {
      when: "November",
      title: "Neon’s brand guidelines",
      text: "So I designed the company’s brand guidelines. They cover the logo, the font for headlines and what each color is used for.",
    },
    {
      when: "December",
      title: "The new homepage",
      // The products, and then what teams build.
      stops: 2,
      text: "This is the live site in the new style. Below the headline, three cards explain the products, and the next section shows what teams build with them.",
    },
    {
      title: "The rest of the site",
      text: "I used the same style on every page, so the products, the solutions and the research all look like they belong to one company.",
    },
    {
      title: "It’s live now",
      text: "Some visitors see this homepage and others see the old one, so we can tell which gets more people to contact the team.",
      also: {
        slug: "coder-cards",
        image: "/images/coder-card-2026.webp",
        name: "Coder Cards",
        text: "Check out another project I did at Neon.",
      },
    },
  ],
  education: [
    {
      crest: "/logos/wisconsin.svg",
      when: "University of Wisconsin–Madison",
      title: "B.S. in economics",
      text: "Each block in this W is a class I took for my major or for my minors in computer science and history. Five of them led to these projects:",
      projects: Object.keys(BLOCK_COLORS),
    },
    {
      crest: "/logos/uva.ico",
      when: "University of Virginia",
      title: "Now I’m studying public policy",
      text: "These are the classes from my first semester at the Frank Batten School. I’ll be here until 2028, and I also run for UVA.",
    },
  ],
  study: [
    {
      title: "What makes college runners improve?",
      text: "I run in college, so I wanted to know if things outside of training matter. I looked at the temperature, the altitude and how hard the school is to get into.",
    },
    {
      title: "7,105 records from 151 schools",
      text: "Each dot is one runner in one event. For each of them, I measured how much their times improved from one year to the next.",
    },
    {
      title: "None of it predicted who improved",
      text: "Each dot shows how closely one factor follows improvement. A dot at either end would be a perfect link and a dot at 0 is no link, and all six landed next to 0.",
    },
    {
      title: "Runners did get faster",
      text: "The median 5k runner improved about 7.6 seconds a year. Where they trained just didn’t explain how much.",
    },
    {
      title: "What it can’t tell me",
      text: "I didn’t have anything about how each runner trained. Some effects could also cancel each other out, so I’d want training data next.",
    },
  ],
  ballot: [
    {
      title: "Where should a campaign spend?",
      text: "Campaigns only have so much time and money. I wanted to know where donations of $200 or less come from, and if the people there vote.",
    },
    {
      title: "Four sets of data, one map",
      text: "I started with 58 million rows of campaign donations. I added Census and 2024 turnout data, and used a federal housing file to match ZIP codes to 3,097 counties.",
    },
    {
      title: "Education predicts donations best",
      text: "I tested eight things about each county, and education was nearly twice as important as household income, which came second. I stacked the counties into two bars to show the difference.",
    },
    {
      title: "The two parties are different",
      // One party at a time.
      stops: 1,
      text: "The taller the spike, the more a county gives per person. For Democrats, education was the strongest driver. For Republicans it was owning a home. Older counties gave more to both.",
    },
    {
      title: "Who votes and who gives",
      // All of them, then the four groups.
      stops: 1,
      text: "Each circle is a county, and bigger ones have more people. In the paper I sorted them into four groups with k-means. This chart is rebuilt from public records and split down the middle.",
    },
    {
      title: "Some vote but don’t give",
      text: "These are mostly older homeowners. I’d build trust with local issues like property tax and senior services first, and ask for money after that.",
    },
    {
      title: "Some give but don’t vote",
      text: "They already care enough to send money, so a campaign doesn’t have to win them over. It has to get them to the polls.",
    },
    {
      title: "Some do both",
      text: "These counties turn out and they donate. I’d keep asking for small donations, and talk about them as a way of having a voice.",
    },
    {
      title: "Some do neither",
      text: "People here need a reason to think it’s worth their time. I’d show them a professional campaign with clear policies and a path to win.",
    },
    {
      title: "What a campaign should do",
      text: "The same plan won’t work everywhere, so I’d check a county’s color before spending there. If people already vote, work on donations. If they already give, spend the time on turnout.",
    },
  ],
  tracker: [
    {
      title: "Who makes nationals?",
      text: "Indoors, only the top 16 in the country make it. As a Division I runner, I spent a lot of time refreshing the lists to see where the cutoff was.",
    },
    {
      title: "So I built a page that checks every night",
      text: "A Python script collects the results each night. The page shows who is in, who is out and the time it takes, which was 3:53.90 for the men’s mile in 2026.",
    },
    {
      title: "Some people drop out",
      text: "When someone scratches, the next person on the list gets in. In the women’s 200m in 2026, 17th and 18th both made it.",
    },
    {
      title: "Throws land where they landed",
      text: "Jumps and throws are drawn where they happen. Each dot here is a shot put, and the arc is the distance it took to make nationals.",
    },
    {
      title: "How they did at nationals",
      text: "Outdoors, runners qualify through the East or the West. This page follows everyone who made it, and in the 2026 women’s 100m, 7 of the top 8 came from the East.",
    },
  ],
  syllabus: [
    {
      title: "Every syllabus is different",
      text: "Each professor writes theirs in their own way, so you never really know where to look for the important information.",
    },
    {
      title: "You upload it and AI reads it",
      text: "My Python backend turns the file into plain text. Then OpenAI’s GPT-4 fills in the same list of fields for every class.",
    },
    {
      title: "Every class gets the same page",
      text: "This is one of my own classes at Wisconsin. If a syllabus leaves something out, like a TA, that card just doesn’t show up.",
    },
    {
      title: "Dates and grades in one place",
      // The calendar, and then the grades.
      stops: 1,
      text: "You can add each class to your calendar and look up the grading scale. You can also pick the grade you want and see the score you need to get it.",
    },
  ],
  athletics: [
    {
      title: "I run for UVA",
      text: "I ran cross country and track at Wisconsin for four years. Now I run for UVA as a graduate student.",
    },
    {
      when: "Wisconsin",
      title: "Three Big Ten titles as a team",
      text: "I was part of three teams that finished first in the Big Ten, and I earned All-Big Ten honors.",
    },
    {
      when: "2024",
      title: "NCAA First Round in the 1500m",
      text: "I qualified in 2024. The First Round is the meet that decides who goes to outdoor nationals.",
    },
    {
      title: "Over 20 hours a week",
      text: "I trained that much while getting my economics degree. It taught me to plan my time and stick with things.",
    },
    {
      title: "Running gave me ideas too",
      text: "I made a planner for weekly mileage and a calculator for lap splits. I also made a tracker for NCAA qualifying.",
      also: {
        slug: "tfrrs-monitor",
        image: "/images/tfrrs.webp",
        name: "NCAA tracker",
        text: "See how I built it.",
      },
    },
  ],
  paces: [
    {
      title: "What pace do I need?",
      text: "When I have a goal time for a race, I want to know how fast each lap has to be. I made a calculator that works it out.",
    },
    {
      title: "A mile isn’t four laps",
      text: "On a 400m track, a mile is four laps and about 9 more meters. The calculator runs those 9 meters first, so every split after that is at the finish line.",
    },
    {
      title: "Then it does every lap",
      text: "This is what the clock should say after each lap of a 4:20 mile. Each lap takes 64.62 seconds.",
    },
    {
      title: "It works on any track",
      text: "Indoor tracks are usually 200m, so you can switch to that or type in another size. You can change the race too.",
    },
    {
      title: "There’s a planner for the week too",
      text: "You type in the miles you’ve run and your goal for the week. It spreads the miles you have left over the days that are still empty.",
    },
  ],
  time: [
    {
      title: "How much of this year is over?",
      text: "Each dot is one day of this year, and the red ones are over. I made a small website that shows this, and the dots here are right for today.",
    },
    {
      title: "It does longer stretches too",
      text: "You can switch it to a month, a decade, a century or even a millennium. These all show where we are today.",
    },
    {
      title: "I made it in about two days",
      text: "This was one of my first projects when I was getting used to web development. I wanted to practice working with time and updating a page constantly.",
    },
  ],
  history: [
    {
      title: "Was the Inquisition about faith?",
      text: "The Spanish Inquisition is usually remembered as a Catholic monarchy stamping out heresy. For my senior capstone, I wanted to know if that story holds up.",
    },
    {
      title: "The Crown took it from the Church",
      text: "In 1478, the Pope let Ferdinand and Isabella choose the inquisitors. He tried to limit them in 1482, Ferdinand refused, and the Pope gave in a year later.",
    },
    {
      title: "Almost everyone accused was a converso",
      text: "Conversos were Jewish families who had converted to Christianity. Each dot stands for one person in every thousand accused, and the gold ones were conversos.",
    },
    {
      title: "It went from belief to blood",
      text: "Church law treated anyone baptized as a Christian. Laws like Toledo’s in 1449 kept conversos out of office because of who their ancestors were.",
    },
    {
      title: "Why it stuck with me",
      text: "It’s a reminder of how easily legal institutions can be turned to serve prejudice. That’s a big part of why I’m interested in policy.",
    },
  ],
  memo: [
    {
      title: "Who decides on crypto?",
      text: "I wrote this memo for my master’s at UVA. It’s addressed to Senator Peter Welch of Vermont, and it covers who is shaping the rules and where each of them stands.",
    },
    {
      when: "June 2025",
      title: "The first bill passed",
      text: "The GENIUS Act set rules for stablecoins, which are tied to the dollar. It passed the Senate 68 to 30, and 18 Democrats voted for it.",
    },
    {
      when: "September 2026",
      title: "The next one didn’t",
      text: "The CLARITY Act would decide which agency is in charge of which crypto. It needed 60 votes to move forward in the Senate and it got 49.",
    },
    {
      title: "Two agencies would share the job",
      text: "The SEC would keep crypto that works like an investment, and the CFTC would take the rest of the trading. The CFTC has a much smaller budget and staff.",
    },
    {
      title: "Where each side stands",
      text: "I looked at the leading supporter, Senator Lummis, and the leading opponent, Senator Warren. For each one, I wrote down what they’d want in a bill.",
    },
  ],
};
