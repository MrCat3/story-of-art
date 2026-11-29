import type { ComparisonText, GlossaryText, PartText, SiteText } from "../types";

export const siteEn: SiteText = {
  title: "The Story of Art · A beginner's guide",
  subtitle: "A study frame beside Gombrich's The Story of Art (Fan Jingzhong's Chinese translation)",
  bookTitle: "The Story of Art",
  description:
    "A beginner's guide to Gombrich's The Story of Art: each chapter condensed, works to look at, exercises, and further study.",
};

export const partsEn: Record<number, PartText> = {
  1: {
    title: "What Images Are For",
    subtitle: "From caves to Rome, and the split between East and West",
    blurb:
      "Who images served first: hunting and ritual, kingship and permanence, temples and empire. Prehistory, Egypt and Greece, Rome and Byzantium, and Islam and China. Perspective and a personal style are not here yet.",
  },
  2: {
    title: "Church, Court, and Town",
    subtitle: "The Middle Ages to the fifteenth century",
    blurb:
      "Church doorways and stained glass, Gothic pointed arches, commissions from city merchants and dukes, until the fifteenth century, when the North and Italy each find their own way of making things look real.",
  },
  3: {
    title: "Harmony, Crisis, and Looking Again",
    subtitle: "The sixteenth to the eighteenth century",
    blurb:
      "The High Renaissance, Venetian color, the crisis after the Reformation, Baroque drama and Dutch daily life, through the reason and satire of the Enlightenment.",
  },
  4: {
    title: "After the Tradition Breaks",
    subtitle: "The nineteenth and twentieth centuries",
    blurb:
      "Revolution and Romanticism, Impressionism and Cézanne, modernist experiment, and what Gombrich calls a story without an ending.",
  },
};

export const comparisonsEn: ComparisonText[] = [
  {
    title: "Lasting vs Telling",
    prompt: "The Egyptian seated statue and the Standard of Ur: which one fears time more, and which one fears being unclear?",
  },
  {
    title: "Formula vs Moment",
    prompt: "Compare how the two figures stand: which one is more a type, and which one is more this moment?",
  },
  {
    title: "Sacred Plane vs Perspectival Space",
    prompt: "Mosaic and mural: do you want to walk in, or stop outside and pray?",
  },
  {
    title: "Theater of Light vs a Quiet Mirror",
    prompt: "Caravaggio and Vermeer: is the light making an event, or describing an ordinary day?",
  },
  {
    title: "Recording vs Building",
    prompt: "Impressionism catches one glance; Cézanne rebuilds. Which picture is more 'finished'? By what standard?",
  },
];

export const glossaryEn: GlossaryText[] = [
  {
    term: "perspective",
    def: "A set of methods for making depth and space on a flat surface. Renaissance Italy wrote it down as a theory. The North reached a likeness in its own way.",
  },
  {
    term: "Baroque",
    def: "The dramatic manner common in Catholic regions around the seventeenth century: light, movement, and emotional force.",
  },
  {
    term: "Rococo",
    def: "The light decorative manner of eighteenth-century courts. When this guide talks about Watteau's picture, it is describing a pleasure that already carries a farewell. That is a reading of one painting, not the general name for Rococo.",
  },
  {
    term: "Impressionism",
    def: "A late-nineteenth-century group concerned with light and the instant. The name comes from a Monet sunrise that looked unfinished.",
  },
  {
    term: "modernism",
    def: "The broad questioning of depiction and tradition around the twentieth century. Form, idea, and the medium itself become the subject.",
  },
  {
    term: "icon",
    def: "A religious image that is not only decoration. It takes part in worship. The Byzantine tradition especially stresses the gaze and the sacred presence.",
  },
  {
    term: "altarpiece",
    def: "A painting of several panels for a church or a private chapel, often telling a biblical story and fitted to the rite.",
  },
  {
    term: "fresco",
    def: "Painting on fresh plaster so the pigment sinks into the wall. Masaccio and Michelangelo, among others, used it.",
  },
];

export const boundariesEn = [
  "The book follows a European story. China, Islam, Africa, and the Americas appear in single chapters and are not the whole of world art.",
  "Women artists and craftspeople rarely appear in the book.",
];

export const museumNamesEn = [
  "Google Arts & Culture",
  "Wikimedia Commons",
  "British Museum collection",
  "The Met open access",
  "Rijksmuseum (Netherlands)",
];
