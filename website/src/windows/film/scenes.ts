// The words of each film, one entry per scene.
import type { WindowId } from "../content";

/** Each project's book cover. */
export const BOOK_COLORS: Record<string, string> = {
  "syllabus-analyzer": "#0f6b66",
  "tiktok-song-duration": "#2a4a86",
  "ncaa-performance-analysis": "#c9e265",
  "resource-allocation-model": "#f4b83f",
  "medieval-history-capstone": "#5b2a6e",
};
type Scene = {
  /** Slugs of the projects to link to. */
  projects?: string[];
  title: string;
  text: string;
  when?: string;
  crest?: string;
};
export const SCENES: Record<WindowId, Scene[]> = {
  songs: [
    {
      title: "Did TikTok make songs shorter?",
      text: "There was talk online that artists were cutting songs down for TikTok, so I decided to test it. Before 2019, the average hit was 3 minutes and 52 seconds, and each line here is one of those seconds.",
    },
    {
      title: "The average hit lost 35 seconds",
      text: "From 2019 on, the average hit is 3 minutes and 17 seconds, so everything past this point is gone.",
    },
    {
      title: "I looked at 1,978 songs",
      text: "I took Billboard’s top 100 songs for every year from 2004 to 2024 and used Python to get their lengths from Spotify. It couldn’t find 122 of them, so those are missing.",
    },
    {
      title: "The gap is too big to be random",
      text: "I ran a t-test comparing the songs before and after 2019. It came out to 17.17, and anything above 2 is usually enough to say the difference is real.",
    },
    {
      title: "Songs were already getting shorter",
      text: "Hits had lost about 28 seconds by 2017, before TikTok launched here. The timing after that fits, but it isn’t enough for me to say TikTok was the cause.",
    },
  ],
  coder: [
    {
      title: "Turning your GitHub into a card",
      text: "I think you can tell a lot from a person’s GitHub profile. Coder Cards takes a sample of your commits and tries to capture your personality as a developer. This is my card for 2026.",
    },
    {
      when: "July",
      title: "I started on paper",
      text: "My computer science teacher told us that coding is like a personal writing style. After playing with the first demo, I wondered how mine would compare to others, so I sketched out what I would want to see.",
    },
    {
      when: "July 22",
      title: "My first prototype",
      text: "I passed the idea into Cursor and got a character on a tall gradient card. I had a bunch of fun with it, but it didn’t tell you much about the person.",
    },
    {
      when: "September",
      title: "The version we launched",
      text: "I moved everything into a bento grid and kept refining it with Roger Wiebe and Charlie Bailey at Neon.ai. Developers have made nearly 1,000 cards since, and I’m incredibly proud of it.",
    },
    {
      when: "Version 2",
      title: "Then I redrew every tile",
      text: "I made the numbers bigger, cut a lot of the words, and gave the stats their own drawings. You can also drag the tiles around and change the theme.",
    },
    {
      when: "December",
      title: "All of these are my card",
      text: "They come from the same GitHub profile, just with different layouts and themes. It’s free, so make one and let me know what you think!",
    },
  ],
  neon: [
    {
      when: "June",
      title: "Redesigning Neon’s website",
      text: "This is the site Neon had when I started in June. It wasn’t built for phones, and it didn’t show who Neon is as a company.",
    },
    {
      when: "Summer",
      title: "My first update missed the mark",
      text: "Once it was done, I felt like the real problem was many layers below anything I was changing. So I stopped patching it and worked out a complete redesign.",
    },
    {
      title: "I tried six directions",
      text: "Before building anything, I mocked up the homepage six different ways and compared them side by side. They went from a clean Swiss grid to a warm research journal.",
    },
    {
      when: "October",
      title: "The one we kept",
      text: "Neon holds 17 patents in conversational AI, so I turned the background into a quiet blueprint grid, like a patent drawing.",
    },
    {
      when: "November",
      title: "Designing the brand guidelines",
      text: "I also designed Neon’s brand guidelines. Headlines are always in Unbounded, and each of the three colors has a job, so nothing is colored just for decoration.",
    },
    {
      when: "December",
      title: "Testing it against the old site",
      text: "The new homepage is in A/B testing right now, and we’re measuring how many visitors reach out to the team. I’m still working on it with sales and marketing.",
    },
  ],
  education: [
    {
      crest: "/logos/wisconsin.svg",
      when: "University of Wisconsin–Madison",
      title: "I studied economics",
      text: "I also minored in computer science and history. Five of my classes turned into projects, and those are the books in color.",
      projects: Object.keys(BOOK_COLORS),
    },
    {
      crest: "/logos/uva.ico",
      when: "University of Virginia",
      title: "Now I’m studying public policy",
      text: "Economics trained me to look at policy problems as tradeoffs, but the real ones are far messier. I’m at the Frank Batten School until 2028, and I also run for UVA.",
    },
  ],
};
