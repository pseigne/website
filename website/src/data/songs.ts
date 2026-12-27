/** Average length of a hit song, 2004 to 2024, read off figure 3.3 in the paper. */
export const SECONDS = [
  250.4, 239.6, 236.5, 246, 236.3, 239, 231.2, 234.2, 225, 231.2, 235.2, 222,
  223.4, 222.9, 211, 194.5, 197.2, 195.3, 201.1, 194.8, 201.2,
];

export const clock = (s: number) =>
  `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;
