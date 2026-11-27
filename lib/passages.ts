/**
 * Public-domain literature excerpts for the Read Aloud · Literature mode.
 *
 * Texts follow the Standard Ebooks editions of the public-domain originals
 * (Project Gutenberg transcriptions of the same works are identical in wording).
 * Each passage is roughly 90–185 words: one reading turn of about 35–80 seconds.
 */

export interface Passage {
  id: string;
  title: string;
  author: string;
  year: number;
  /** where the excerpt starts, e.g. "Chapter 1" */
  source: string;
  /** one line on what to listen for while reading */
  note: string;
  paragraphs: string[];
}

export const PASSAGES: Passage[] = [
  {
    id: "pride-and-prejudice",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    year: 1813,
    source: "Chapter 1",
    note: "Long periodic sentences, then quick sarcastic dialogue. Keep the irony dry, never sing-song.",
    paragraphs: [
      "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered as the rightful property of some one or other of their daughters.",
      "\"My dear Mr. Bennet,\" said his lady to him one day, \"have you heard that Netherfield Park is let at last?\"",
      "Mr. Bennet replied that he had not.",
      "\"But it is,\" returned she; \"for Mrs. Long has just been here, and she told me all about it.\"",
      "Mr. Bennet made no answer.",
      "\"Do not you want to know who has taken it?\" cried his wife impatiently.",
      "\"You want to tell me, and I have no objection to hearing it.\"",
    ],
  },
  {
    id: "jane-eyre",
    title: "Jane Eyre",
    author: "Charlotte Brontë",
    year: 1847,
    source: "Chapter 1",
    note: "Slow, heavy first-person narration. Let the clauses breathe and land the final contrast.",
    paragraphs: [
      "There was no possibility of taking a walk that day. We had been wandering, indeed, in the leafless shrubbery an hour in the morning; but since dinner (Mrs. Reed, when there was no company, dined early) the cold winter wind had brought with it clouds so sombre, and a rain so penetrating, that further outdoor exercise was now out of the question.",
      "I was glad of it: I never liked long walks, especially on chilly afternoons: dreadful to me was the coming home in the raw twilight, with nipped fingers and toes, and a heart saddened by the chidings of Bessie, the nurse, and humbled by the consciousness of my physical inferiority to Eliza, John, and Georgiana Reed.",
    ],
  },
  {
    id: "wuthering-heights",
    title: "Wuthering Heights",
    author: "Emily Brontë",
    year: 1847,
    source: "Chapter 1",
    note: "Ironic, self-amused narrator. Light stress on the adjectives; don’t flatten the dashes.",
    paragraphs: [
      "1801.—I have just returned from a visit to my landlord—the solitary neighbour that I shall be troubled with. This is certainly a beautiful country! In all England, I do not believe that I could have fixed on a situation so completely removed from the stir of society. A perfect misanthropist's heaven: and Mr. Heathcliff and I are such a suitable pair to divide the desolation between us. A capital fellow! He little imagined how my heart warmed towards him when I beheld his black eyes withdraw so suspiciously under their brows, as I rode up, and when his fingers sheltered themselves, with a jealous resolution, still further in his waistcoat, as I announced my name.",
    ],
  },
  {
    id: "a-tale-of-two-cities",
    title: "A Tale of Two Cities",
    author: "Charles Dickens",
    year: 1859,
    source: "Book the First, Chapter 1",
    note: "Parallel clauses: the rhythm is the meaning. Match the pairs and drop your pitch at each comma group.",
    paragraphs: [
      "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair, we had everything before us, we had nothing before us, we were all going direct to Heaven, we were all going direct the other way—in short, the period was so far like the present period, that some of its noisiest authorities insisted on its being received, for good or for evil, in the superlative degree of comparison only.",
      "There were a king with a large jaw and a queen with a plain face, on the throne of England; there were a king with a large jaw and a queen with a fair face, on the throne of France. In both countries it was clearer than crystal to the lords of the State preserves of loaves and fishes, that things in general were settled forever.",
    ],
  },
  {
    id: "frankenstein",
    title: "Frankenstein",
    author: "Mary Shelley",
    year: 1818,
    source: "Volume I — the night the creature wakes",
    note: "Gothic dread: long vowels, falling endings, and a hard stop before the horror lands.",
    paragraphs: [
      "It was on a dreary night of November, that I beheld the accomplishment of my toils. With an anxiety that almost amounted to agony, I collected the instruments of life around me, that I might infuse a spark of being into the lifeless thing that lay at my feet. It was already one in the morning; the rain pattered dismally against the panes, and my candle was nearly burnt out, when, by the glimmer of the half-extinguished light, I saw the dull yellow eye of the creature open; it breathed hard, and a convulsive motion agitated its limbs.",
      "How can I describe my emotions at this catastrophe, or how delineate the wretch whom with such infinite pains and care I had endeavoured to form? His limbs were in proportion, and I had selected his features as beautiful. Beautiful!—Great God!",
    ],
  },
  {
    id: "the-picture-of-dorian-gray",
    title: "The Picture of Dorian Gray",
    author: "Oscar Wilde",
    year: 1890,
    source: "Chapter 1",
    note: "Lush sensory prose. Sink into the adjectives and keep the list rhythm even.",
    paragraphs: [
      "The studio was filled with the rich odour of roses, and when the light summer wind stirred amidst the trees of the garden, there came through the open door the heavy scent of the lilac, or the more delicate perfume of the pink-flowering thorn.",
      "In the centre of the room, clamped to an upright easel, stood the full-length portrait of a young man of extraordinary personal beauty, and in front of it, some little distance away, was sitting the artist himself, Basil Hallward, whose sudden disappearance some years ago caused, at the time, such public excitement and gave rise to so many strange conjectures.",
      "As the painter looked at the gracious and comely form he had so skilfully mirrored in his art, a smile of pleasure passed across his face, and seemed about to linger there. But he suddenly started up, and closing his eyes, placed his fingers upon the lids, as though he sought to imprison within his brain some curious dream from which he feared he might awake.",
    ],
  },
  {
    id: "little-women",
    title: "Little Women",
    author: "Louisa May Alcott",
    year: 1868,
    source: "Chapter 1 — Playing Pilgrims",
    note: "Four voices in a row: give each sister a different tone — grumbling, sighing, comforting.",
    paragraphs: [
      "\"Christmas won't be Christmas without any presents,\" grumbled Jo, lying on the rug.",
      "\"It's so dreadful to be poor!\" sighed Meg, looking down at her old dress.",
      "\"I don't think it's fair for some girls to have plenty of pretty things, and other girls nothing at all,\" added little Amy, with an injured sniff.",
      "\"We've got father and mother and each other,\" said Beth contentedly, from her corner.",
      "The four young faces on which the firelight shone brightened at the cheerful words, but darkened again as Jo said sadly—",
      "\"We haven't got father, and shall not have him for a long time.\" She didn't say \"perhaps never,\" but each silently added it, thinking of father far away, where the fighting was.",
    ],
  },
  {
    id: "the-adventures-of-sherlock-holmes",
    title: "The Adventures of Sherlock Holmes",
    author: "Arthur Conan Doyle",
    year: 1892,
    source: "A Scandal in Bohemia — opening",
    note: "Measured Victorian narration: even pace, clear thought groups, no dramatic swoops.",
    paragraphs: [
      "To Sherlock Holmes she is always the woman. I have seldom heard him mention her under any other name. In his eyes she eclipses and predominates the whole of her sex. It was not that he felt any emotion akin to love for Irene Adler. All emotions, and that one particularly, were abhorrent to his cold, precise but admirably balanced mind. He was, I take it, the most perfect reasoning and observing machine that the world has seen, but as a lover he would have placed himself in a false position.",
    ],
  },
  {
    id: "the-great-gatsby",
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    year: 1925,
    source: "Chapter 1",
    note: "Conversational, confiding American narrator. Light linking, easy contractions.",
    paragraphs: [
      "In my younger and more vulnerable years my father gave me some advice that I've been turning over in my mind ever since.",
      "\"Whenever you feel like criticizing anyone,\" he told me, \"just remember that all the people in this world haven't had the advantages that you've had.\"",
      "He didn't say any more, but we've always been unusually communicative in a reserved way, and I understood that he meant a great deal more than that. In consequence, I'm inclined to reserve all judgements, a habit that has opened up many curious natures to me and also made me the victim of not a few veteran bores.",
    ],
  },
  {
    id: "mrs-dalloway",
    title: "Mrs Dalloway",
    author: "Virginia Woolf",
    year: 1925,
    source: "Opening",
    note: "Stream of consciousness: keep the commas light and the momentum forward, never list-like.",
    paragraphs: [
      "Mrs. Dalloway said she would buy the flowers herself.",
      "For Lucy had her work cut out for her. The doors would be taken off their hinges; Rumpelmayer's men were coming. And then, thought Clarissa Dalloway, what a morning—fresh as if issued to children on a beach.",
      "She stiffened a little on the kerb, waiting for Durtnall's van to pass. A charming woman, Scrope Purvis thought her (knowing her as one does know people who live next door to one in Westminster); a touch of the bird about her, of the jay, blue-green, light, vivacious, though she was over fifty, and grown very white since her illness. There she perched, never seeing him, waiting to cross, very upright.",
    ],
  },
  {
    id: "the-secret-garden",
    title: "The Secret Garden",
    author: "Frances Hodgson Burnett",
    year: 1911,
    source: "Chapter 1 — There Is No One Left",
    note: "Storytelling to a child: warm and steady, with clear final consonants.",
    paragraphs: [
      "When Mary Lennox was sent to Misselthwaite Manor to live with her uncle everybody said she was the most disagreeable-looking child ever seen. It was true, too. She had a little thin face and a little thin body, thin light hair and a sour expression. Her hair was yellow, and her face was yellow because she had been born in India and had always been ill in one way or another. Her father had held a position under the English Government and had always been busy and ill himself, and her mother had been a great beauty who cared only to go to parties and amuse herself with gay people. She had not wanted a little girl at all, and when Mary was born she handed her over to the care of an Ayah, who was made to understand that if she wished to please the Mem Sahib she must keep the child out of sight as much as possible.",
    ],
  },
];

export const PASSAGES_ATTRIBUTION = "Public-domain excerpts · text from Standard Ebooks";

export function passageAt(index: number): Passage {
  const count = PASSAGES.length;
  const safe = Number.isFinite(index) ? Math.trunc(index) : 0;
  return PASSAGES[((safe % count) + count) % count];
}

/** The text exactly as the reader should say it — also the Azure reference text. */
export function passageText(passage: Passage): string {
  return passage.paragraphs.join("\n\n");
}

export function passageWordCount(passage: Passage): number {
  return passageText(passage).split(/\s+/).filter(Boolean).length;
}

/** Rough reading time at a calm 150 wpm. */
export function passageReadSeconds(passage: Passage): number {
  return Math.max(10, Math.round((passageWordCount(passage) / 150) * 60));
}
