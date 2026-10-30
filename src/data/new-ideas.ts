/**
 * Reference content for /new-ideas (developer preview). It ships with the app, so it is a
 * draft to review before it goes to farmers; the backend does not serve it yet.
 */

export type IdeaKind = "crop" | "pest" | "control" | "video" | "seed";

export interface Idea {
  kind: IdeaKind;
  title: string;
  /** One-line summary shown under the title. */
  summary: string;
  /** Short facts shown as bullets. */
  points: string[];
  /** Video link; empty until a real training video is picked. */
  url?: string;
}

export const KINDS: { kind: IdeaKind; label: string }[] = [
  { kind: "crop", label: "Crop info" },
  { kind: "pest", label: "Crop-spoiling pests" },
  { kind: "control", label: "Pest control" },
  { kind: "video", label: "Farmer Tube" },
  { kind: "seed", label: "Seed info" },
];

export const IDEAS: Idea[] = [
  {
    kind: "crop",
    title: "Rice (Sali / Ahu)",
    summary: "The main Assam crop. Sali is the monsoon crop, Ahu the early one.",
    points: ["Needs standing water in the field for most of its growth", "Sali: sow in June–July, harvest Nov–Dec", "Watch for blast and stem borer in humid weather"],
  },
  {
    kind: "crop",
    title: "Tomato",
    summary: "A quick cash crop that sells daily at local markets.",
    points: ["Stake the plants so fruit stays off the soil", "Water evenly: uneven watering cracks the fruit", "Rotate with a non-nightshade crop to cut disease"],
  },
  {
    kind: "crop",
    title: "Potato",
    summary: "A cool-season crop planted after the rains.",
    points: ["Plant in well-drained, loose soil", "Earth up the rows as the plants grow", "Late blight spreads fast in cool, damp spells"],
  },
  {
    kind: "pest",
    title: "Stem borer",
    summary: "Caterpillars bore into the stem of rice and maize.",
    points: ["Sign: dead central shoot, or white empty panicles", "Worst in dense, heavily fertilised fields", "Clear stubble after harvest"],
  },
  {
    kind: "pest",
    title: "Aphids",
    summary: "Small sap-sucking insects on leaf undersides and shoot tips.",
    points: ["Sign: curled leaves and a sticky coating", "Spread plant viruses", "Ants on a plant often point to aphids"],
  },
  {
    kind: "pest",
    title: "Fruit and shoot borer",
    summary: "Attacks brinjal (eggplant), tomato and okra.",
    points: ["Sign: wilted shoot tips and holes in fruit", "Remove and bury damaged shoots and fruit", "Frequent checks matter more than one big spray"],
  },
  {
    kind: "control",
    title: "Neem oil spray",
    summary: "A plant-based spray for soft-bodied insects such as aphids.",
    points: ["Spray in the evening, not in strong sun", "Repeat after rain", "Follow the dilution on the product label"],
  },
  {
    kind: "control",
    title: "Pheromone traps",
    summary: "Lures that catch male moths so fewer eggs are laid.",
    points: ["Use them to monitor as well as to control", "Change the lure on the maker's schedule", "Works best across a whole village, not one plot"],
  },
  {
    kind: "control",
    title: "Crop rotation and clean fields",
    summary: "No spray needed: break the pest's cycle.",
    points: ["Do not plant the same family in the same plot every season", "Remove crop residue and weeds that host pests", "Use healthy, treated seed"],
  },
  {
    kind: "video",
    title: "Preparing a nursery bed for rice",
    summary: "Training video: seed bed, spacing and when to transplant.",
    points: ["Topic: rice", "Length and link to be added"],
  },
  {
    kind: "video",
    title: "Spotting pests early",
    summary: "Training video: what to look for on leaves and stems each week.",
    points: ["Topic: scouting", "Length and link to be added"],
  },
  {
    kind: "video",
    title: "Making and using neem spray",
    summary: "Training video: a safe, low-cost spray and how to apply it.",
    points: ["Topic: pest control", "Length and link to be added"],
  },
  {
    kind: "seed",
    title: "Choosing good seed",
    summary: "What to check before you buy.",
    points: ["Buy from a licensed seller and keep the bill", "Check the packing date and the germination rate on the label", "Prefer varieties suited to your district"],
  },
  {
    kind: "seed",
    title: "Saving your own seed",
    summary: "Works for open-pollinated crops, not for hybrids.",
    points: ["Pick seed from the healthiest plants", "Dry fully and store cool and dry", "Hybrid seed does not breed true; buy fresh each season"],
  },
  {
    kind: "seed",
    title: "Seed treatment and germination test",
    summary: "Two cheap steps before sowing.",
    points: ["Test: sprout 100 seeds in damp cloth and count", "Low germination means sow thicker or change the lot", "Treat seed against fungus only as the label directs"],
  },
];
