// Every tile in the splits, time, history and memo windows.
import {
  Accused,
  Along,
  Book,
  Bull,
  Capitol,
  Church,
  Clock,
  Coin,
  Crown,
  Fact,
  Family,
  Key,
  Laps,
  Letter,
  Office,
  Races,
  Scales,
  Senate,
  Speaker,
  Start,
  Stretch,
  Track,
  TwoDays,
  Week,
  YearDots,
  YearPercent,
} from "./tileArt";
import type { Faces } from "./Tiles";

export const SPLITS: Faces = {
  goal: ["ink huge", <Fact name="Goal for the mile" big="4:20" />],
  track: ["clay", <Track run />],
  nine: ["ink huge", <Fact name="First" big="9m" />],
  start: ["clay", <Start />],
  four: [
    "sea huge",
    <Fact name="Then">
      <Laps />
    </Fact>,
  ],
  lap1: [
    "ink huge",
    <Fact name="Lap 1" big="1:06">
      <Along part={0.25} />
    </Fact>,
  ],
  lap2: [
    "sea huge",
    <Fact name="Lap 2" big="2:10">
      <Along part={0.5} />
    </Fact>,
  ],
  lap3: [
    "clay huge",
    <Fact name="Lap 3" big="3:15">
      <Along part={0.75} />
    </Fact>,
  ],
  lap4: [
    "ink huge",
    <Fact name="Finish" big="4:20">
      <Along part={1} />
    </Fact>,
  ],
  indoor: [
    "sea",
    <Fact name="200m">
      <Track lanes={2} />
    </Fact>,
  ],
  outdoor: [
    "clay",
    <Fact name="400m">
      <Track lanes={4} />
    </Fact>,
  ],
  races: [
    "ink",
    <Fact name="Races">
      <Races />
    </Fact>,
  ],
  week: [
    "sea",
    <Fact name="This week">
      <Week />
    </Fact>,
  ],
  miles: ["ink huge", <Fact name="Miles run" big="43" />],
  left: ["clay huge", <Fact name="Goal" big="55" />],
};
export const TIME: Faces = {
  year: ["night", <YearDots />],
  percent: ["night huge", <YearPercent />],
  month: ["night", <Stretch of="Month" />],
  decade: ["night", <Stretch of="Decade" />],
  century: ["night", <Stretch of="Century" />],
  millennium: ["night", <Stretch of="Millennium" />],
  clock: ["night", <Clock />],
  days: [
    "night",
    <Fact name="Days">
      <TwoDays />
    </Fact>,
  ],
  html: ["night word", <b>HTML</b>],
  css: ["night word", <b>CSS</b>],
  js: ["night word", <b>JS</b>],
};
export const HISTORY: Faces = {
  church: [
    "stone",
    <Fact name="Church">
      <Church />
    </Fact>,
  ],
  crown: [
    "wine",
    <Fact name="Crown">
      <Crown />
    </Fact>,
  ],
  took1478: [
    "stone",
    <Fact name="1478">
      <Bull />
    </Fact>,
  ],
  took1482: [
    "stone",
    <Fact name="1482">
      <Bull no />
    </Fact>,
  ],
  took1483: [
    "wine",
    <Fact name="1483">
      <Crown small />
    </Fact>,
  ],
  barcelona: [
    "wine share",
    <Fact name="Barcelona, 1488 to 1505" big="99.3%">
      <Accused of={993} />
    </Fact>,
  ],
  valencia: [
    "stone share",
    <Fact name="Valencia, 1484 to 1530" big="91.6%">
      <Accused of={916} />
    </Fact>,
  ],
  belief: [
    "stone",
    <Fact name="Belief">
      <Book />
    </Fact>,
  ],
  blood: [
    "wine",
    <Fact name="Ancestry">
      <Family />
    </Fact>,
  ],
  law: ["stone", <Scales />],
};
export const MEMO: Faces = {
  capitol: ["navy2", <Capitol />],
  coin: ["azure", <Coin />],
  letter: [
    "brick",
    <Fact name="Memo">
      <Letter />
    </Fact>,
  ],
  genius: [
    "navy2",
    <Fact name="GENIUS Act, Senate">
      <Senate yes={68} no={30} joined={18} />
      <Key
        items={[
          ["hi", "18 Democrats"],
          ["b", "30 against"],
        ]}
      />
    </Fact>,
  ],
  clarity: [
    "brick",
    <Fact name="CLARITY Act, Senate">
      <Senate yes={49} no={50} needs />
      <Key
        items={[
          ["a", "49 for"],
          ["b", "50 against"],
          ["hi", "60 needed"],
        ]}
      />
    </Fact>,
  ],
  sec: [
    "navy2",
    <Fact name="SEC">
      <Office floors={7} wide={6} />
    </Fact>,
  ],
  cftc: [
    "azure",
    <Fact name="CFTC">
      <Office floors={3} wide={3} />
    </Fact>,
  ],
  lummis: [
    "azure",
    <Fact name="Lummis">
      <Speaker yes />
    </Fact>,
  ],
  warren: [
    "brick",
    <Fact name="Warren">
      <Speaker />
    </Fact>,
  ],
  agree: ["navy2 may", <Fact name="Open to" big="Consumer disclosures" />],
  agree2: [
    "navy2 may",
    <Fact name="Wants" big="Strict money laundering rules" />,
  ],
};
