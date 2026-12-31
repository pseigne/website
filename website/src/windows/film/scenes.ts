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
      // The five books come out, and then show their covers.
      stops: 2,
      text: "Each book in this W is a class I took for my major or for my minors in computer science and history. Five of them led to projects.",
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
      title: "Can you predict who gets faster?",
      // The photo, the results over it, then the runners as dots.
      stops: 2,
      text: "Winning comes down to one percents. In the 2025 NCAA 1500m final, the top 11 finished within 0.7 seconds of each other.",
    },
    {
      title: "The marathon was even closer",
      // The tape, then the photo finish.
      stops: 1,
      text: "At the 2025 World Championships in Tokyo, the men’s marathon came down to 0.03 seconds. That’s after more than two hours of running, and it was closer than the 100m.",
    },
    {
      title: "Everyone has a theory",
      text: "About 95% of getting better is running, eating and sleeping. The rest is theories, like the weather, the altitude or how hard your school is.",
    },
    {
      title: "My coach had a theory too",
      text: "Anecdotally, the engineers on my team seemed to get sick or injured more, and my coach always said it was because they stayed up late studying and were stressed more often.",
    },
    {
      title: "I tested it on 4,720 runners",
      text: "For my machine learning class, I tested different ML methods to see if they could predict improvement without the most important factors, like training and sleep. Each dot is a runner in a 5k.",
    },
    {
      title: "Most of them got faster",
      text: "I used 37,917 results from Division I and III, and kept everyone with at least two seasons. This is how many seconds their 5k improved per year.",
    },
    {
      title: "Weather and school barely matter",
      text: "I matched each runner with the weather and the numbers of their school. If one of these mattered, the white line would tilt, and it stays almost flat for all three.",
      stops: 2,
    },
    {
      title: "Where you start matters most",
      text: "This is the one that tilts. Slower runners improved more, because going from 17 to 16 minutes is easier than going from 14 to 13. Gender and division came next.",
    },
    {
      title: "Simple lines beat the forest",
      text: "A random forest is made of trees like the orange one here, which learned from 120 runners. It fits each of them, but it’s far off for new runners, the green ones. The straight line does better.",
      stops: 1,
    },
    {
      title: "My first model was perfect",
      text: "It explained 100% of the differences, because I had accidentally given it a variable built from the finish time. Without it, the best model explained 9.5%, and the forest was worse than guessing the average.",
      stops: 1,
    },
    {
      title: "It’s hard without the other 99%",
      text: "You can’t really predict the one percents without the rest. Next I’d want training load, mileage, sleep, coaching and majors, so I can check if engineers actually perform worse.",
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
      text: "Indoors, only the top 16 in the country make it. These are the 50 fastest men’s milers of 2026 as if they ran one race, with 16th place at the line.",
    },
    {
      title: "Some people drop out",
      text: "When someone scratches, the next person on the list gets in. The miler in 3rd scratched in 2026, so 17th made it with a 3:54.35.",
    },
    {
      title: "I built a page that kept track",
      text: "As a Division I runner, I spent a lot of time refreshing the lists to see where the cutoff was. A Python script collected the results every night, and the page drew each event as a race like this one.",
    },
    {
      title: "Now every cutoff races",
      text: "Each dot is the 16th fastest mile of a season. The 2013 cutoff finishes about 33 meters behind the one from 2025. Before 2013 there were qualifying standards instead of a top 16, so I left those years out.",
    },
    {
      title: "It got a lot faster in 2022",
      text: "The men’s mile cutoff was 3:57.78 in 2021 and 3:55.89 a year later, and by 2026 it was 3:53.90. The hollow dot is 2020, when the meet was cancelled.",
    },
    {
      title: "It wasn’t only the men’s mile",
      // The women's mile, the women's 5000m and the men's 5000m.
      stops: 2,
      text: "The women’s mile cutoff went from 4:36.59 in 2013 to 4:28.30 in 2026. In the 5000m, the women’s got almost 42 seconds faster over those years, and the men’s dropped 17 seconds in 2022 alone.",
    },
    {
      title: "Now it’s an archive",
      text: "I had to shut down the nightly updates because TFRRS, the site with the official results, changed its policy. The page is still up as a historical archive, and it goes back to 2010.",
    },
  ],
  syllabus: [
    {
      title: "Every syllabus is different",
      text: "Each professor writes theirs in their own way, so you never really know where to look for the important information.",
    },
    {
      title: "You upload it and AI reads it",
      // The top of the page, and then the rest of it.
      stops: 1,
      text: "This is CS571, one of my own classes at Wisconsin. What I’d want to know is highlighted, and it’s spread out over the whole page.",
    },
    {
      title: "It turns into plain text",
      // Plain text, and then the fields.
      stops: 1,
      text: "My Python backend turns the file into plain text. Then OpenAI’s GPT-4 fills in the same list of fields for every class.",
    },
    {
      title: "Every class gets the same page",
      text: "These are the same words, now where I can find them. If a syllabus leaves something out, like a TA, that card just doesn’t show up.",
    },
    {
      title: "Lectures go on your calendar",
      // The app’s own list, and then the week.
      stops: 1,
      text: "Every class time has a button that adds it to your calendar. This is what the week of the midterm looks like.",
    },
    {
      title: "What do I need on the final?",
      // An A, an AB and a B.
      stops: 2,
      text: "You pick the grade you want and it tells you the score you need. In this example I put in 92% for everything before the final, so an A takes a perfect score.",
    },
  ],
  athletics: [
    {
      title: "From Wisconsin to UVA",
      // The start, and then the first steps.
      stops: 1,
      text: "This is the start of a race at the NCAA outdoor meet. I ran cross country and track for Wisconsin for four years, and now I run for UVA as a graduate student.",
    },
    {
      when: "Wisconsin",
      title: "Three Big Ten titles as a team",
      // Two pictures of the team.
      stops: 1,
      text: "There’s a lane here for each one. I was part of three teams that finished first in the Big Ten, and I earned All-Big Ten honors.",
    },
    {
      when: "2024",
      title: "NCAA First Round in the 1500m",
      // The first 300m, and then three more laps.
      stops: 1,
      text: "I qualified for the meet that decides who goes to outdoor nationals. The line around the picture is a 1500, which is three and three quarter laps.",
    },
    {
      title: "Over 20 hours a week",
      // The whole week, and then the hours I trained.
      stops: 1,
      text: "Each block is one hour of the week, and 20 of them stay lit. I trained at least that much while getting my economics degree, which taught me to plan my time and stick with things.",
    },
    {
      title: "Running gave me ideas too",
      text: "I made a planner for weekly mileage and a calculator for lap splits. I also made a tracker for NCAA qualifying, which is now an archive.",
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
      text: "This is what the clock should say after each lap of a 4:20 mile.",
      stops: 3,
    },
    {
      title: "Those are the splits",
      text: "These are the same four laps, pulled out straight. To run 4:20, each one has to take 64.62 seconds.",
    },
    {
      title: "It works on any track",
      text: "Indoor tracks are usually 200m, so the same mile is eight laps of 32.31 seconds. You can type in another size, and you can change the race too.",
    },
    {
      title: "There’s a planner for the week too",
      text: "Each track here is one mile. You type in the miles you’ve run and your goal for the week, and it spreads the miles you have left, in black here, over the days that are still empty.",
      stops: 1,
    },
    {
      title: "Both are on one page",
      text: "They started as two separate projects, and now each one has its own tab.",
    },
  ],
  time: [
    {
      title: "How much of today is over?",
      text: "Each dot is one minute of today. The dark ones are over, and the white one is happening right now.",
    },
    {
      title: "How much of this year?",
      // This month, then the year.
      stops: 1,
      text: "Now each dot is a day and the white one is today. I made a small website that shows this, and the dots here are right for today.",
    },
    {
      title: "It does longer stretches too",
      // The decade, then the century.
      stops: 1,
      text: "You can switch the site to a decade or a century. Every dot here is still one day, so today gets hard to find.",
    },
    {
      title: "This millennium just started",
      text: "It goes all the way up to a thousand years. Every day until 2999 is in here, and only the dark corner is over.",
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
      when: "1391",
      title: "Many Jews were baptized",
      text: "The people who just joined the crowd are Jews who converted after the massacres of 1391. They were called conversos, and the Church saw them as Christians, so here they look like everyone else.",
    },
    {
      when: "1449",
      title: "It went from belief to blood",
      text: "The lines go back to everyone’s ancestors. A law in Toledo kept conversos, in red, out of office because of their Jewish ancestry, even though they were baptized. The Pope condemned it, but laws like it spread across Spain.",
      stops: 1,
    },
    {
      when: "1478 to 1483",
      title: "The Crown took it from the Church",
      text: "Ferdinand and Isabella asked for an Inquisition they could run themselves. The red seal is control over it, and the Pope and the Crown each held one end of the line.",
      stops: 2,
    },
    {
      title: "Almost everyone accused was a converso",
      text: "Each person here stands for one in every thousand accused, and the red ones were conversos. If it had been about heresy in general, I’d expect a lot more people from old Christian families.",
      stops: 1,
    },
    {
      when: "1492",
      title: "Then the Jews were expelled",
      text: "The Inquisition could only try people who were baptized. In March 1492, the Crown expelled the Jews who hadn’t converted, with a decree that relied on neither Church law nor the Pope.",
      stops: 1,
    },
    {
      title: "Why it stuck with me",
      text: "These are the same people as at the start, without the red. It’s a reminder of how easily legal institutions can be turned to serve prejudice, and that’s a big part of why I’m interested in policy.",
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
      text: "The GENIUS Act set rules for stablecoins, which are tied to the dollar. It needed 60 votes in the Senate and got 68, and 18 of those came from Democrats.",
      stops: 1,
    },
    {
      when: "July 2025",
      title: "The House passed two in a week",
      text: "It passed the GENIUS Act, and then a second bill called the CLARITY Act, which would decide which agency is in charge of which crypto.",
      stops: 1,
    },
    {
      when: "September 2026",
      title: "The second bill stalled",
      text: "The CLARITY Act also needed 60 votes to move forward in the Senate. It got 49, so it was 11 short.",
      stops: 1,
    },
    {
      title: "Two agencies would share the job",
      text: "The SEC would keep crypto that works like an investment, and the CFTC would take the trading of digital commodities. One token, in blue here, could start with the SEC and move over later. The CFTC has a much smaller budget and staff.",
      stops: 1,
    },
    {
      title: "Where each side stands",
      text: "I looked at the leading supporter, Senator Lummis, and the leading opponent, Senator Warren. For each one, I wrote down what they’d want in a bill.",
    },
    {
      title: "The votes are in the middle",
      text: "Neither of them is likely to move, so I suggested winning over moderate Democrats. They want more guardrails written into the bill, like reserve requirements and ethics rules.",
    },
    {
      title: "Why I wrote to Senator Welch",
      text: "He’s on the Senate Agriculture Committee, which handles the CFTC’s part of any bill like this. That gives him a say in whatever comes next.",
    },
  ],
};
