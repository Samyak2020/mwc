// Motion tokens: the single source of truth for timing and easing.
// Tune these once and every animation on the site stays consistent.
import type { Transition } from "motion/react";

export const duration = {
  fast: 0.15, // hover, press, small state changes
  base: 0.3, // menus, toggles, most UI responses
  slow: 0.6, // section reveals, hero sequence
} as const;

export const ease = {
  out: [0.22, 1, 0.36, 1], // things entering
  inOut: [0.65, 0, 0.35, 1], // things moving on screen
  in: [0.55, 0, 1, 0.45], // things leaving
} as const;

export const spring: Transition = { type: "spring", stiffness: 400, damping: 32 };

export const stagger = 0.08;

// Hero load sequence: headline lines start after a short beat, then the
// nav/intro fade in as the last line lands.
export const heroSequence = {
  headlineDelay: 0.15,
  chromeDelay: 0.15 + stagger * 4 + duration.slow * 0.5,
} as const;

// Smoothing for scroll-linked motion. Slightly under-damped so the
// mountains "pop" a touch past their mark before settling.
export const scrollSpring = { stiffness: 220, damping: 22, mass: 0.6 } as const;

// Hero scroll scene (values in Figma px on the 1440 frame).
export const heroScroll = {
  // How far each mountain peak rises while the hero scrolls away.
  peakRise: { left: 260, right: 400 },
  // Industries content starts this far up, hidden under the hero photo,
  // and settles as the hero leaves: it moves slower than the page.
  parallax: 240,
  // Portion of the hero scroll over which the nav fills in.
  ctaMorph: [0.72, 1] as const,
  // Photo darkening: the image ships with a 35% ink overlay (Figma); while
  // the hero scrolls away it deepens to 75%. `over` is the share of the hero
  // scroll it takes to get there.
  darken: { from: 0.35, to: 0.75, over: 0.6 },
} as const;

// The "MWC HELPS" bar gliding to the hovered industry.
export const barSpring: Transition = { type: "spring", stiffness: 320, damping: 34, mass: 0.9 };

// Workstreams: pinned while the row of cards scrolls sideways.
export const workstreamsScroll = {
  // extra vertical scroll per px of horizontal travel (>1 = slower sideways)
  ratio: 1,
} as const;

// Controlled image parallax: photos drift inside fixed frames (Apple-style:
// spring-smoothed, no overshoot, settles into focus at the screen centre).
export const parallax = {
  // max drift either way, as % of the image box
  travel: 6,
  // over-scale: at the edges of the travel (must exceed 1 + 2·travel%) …
  scaleEdge: 1.16,
  // … easing to this as the image reaches the centre ("settles into focus")
  scaleCentre: 1.1,
  // critically damped follow (Apple: damping 1.0, response ~0.3–0.4 s)
  spring: { bounce: 0, visualDuration: 0.35 },
  // workstreams only: horizontal stretch at speed, encodes momentum
  stretch: { max: 0.02, atVelocity: 6000 }, // up to +2% scaleX at ≥6000 px/s
} as const;

// Smooth scrolling (Lenis): fraction of the remaining distance covered per
// frame. Lower = silkier but laggier; 0.1 keeps it responsive.
export const smoothScroll = {
  lerp: 0.1,
  wheelMultiplier: 1,
} as const;

// Comp 4 v2 industry cards (Figma 728:1239): the hovered card widens to the
// open size while the others share the rest; its copy fades up once the card
// is mostly open.
export const industryCards = {
  open: 562, // open card width on the 1440 frame
  resize: { duration: 0.7, ease: [0.65, 0, 0.35, 1] as const },
  contentDelay: 0.25,
} as const;

// Scroll reveals (comp 4 v2, after sereinwealth.com): content rises a short
// way, fades in and comes into focus from a slight blur as it enters the
// viewport. Elements in a group follow one another a step apart.
export const scrollReveal = {
  y: 22,
  blur: 6,
  duration: 0.7,
  ease: [0.16, 1, 0.3, 1] as const,
  step: 0.12, // between elements of a group (cards, columns)
  wordStep: 0.035, // between words of a split paragraph
  // how far into the viewport an element must be before it plays
  margin: "0px 0px -12% 0px",
} as const;

// Nav dropdown (after maisa.ai): a white panel drops from the bar, the page
// behind blurs; the industry drawings build up step by step.
export const navMenu = {
  openDelay: 0.08, // hover intent before opening (s)
  closeDelay: 0.18, // grace period when the pointer leaves (s)
  panel: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  content: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
  build: { stepDelay: 0.07, draw: 0.45, fill: 0.3 },
  // Services picture: an unhurried camera. It waits for the pointer to settle on
  // a service, then glides in on it as its line runs out and its icon opens into
  // a pill; it pulls back slower still. Critically damped springs: they start
  // and stop softly, never overshoot, and a change of mind mid-move bends the
  // path instead of restarting it.
  service: {
    settle: 140, // ms on one link before the camera follows
    rest: 200, // ms off the links before it pulls back
    zoom: 1.5,
    fade: 0.8, // s, the photos cross-fading behind the hub
    in: { type: "spring", stiffness: 22, damping: 9.4, mass: 1, restDelta: 0.001 } as const,
    out: { type: "spring", stiffness: 14, damping: 7.5, mass: 1, restDelta: 0.001 } as const,
    line: { duration: 0.85, delay: 0.12, ease: [0.45, 0, 0.2, 1] as const },
  },
  // Projects picture: photos cross-fade and settle, the result rises over them
  project: {
    photo: { scale: 1.06, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
    text: { rise: 12, in: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const, delay: 0.08 }, out: { duration: 0.12, ease: "linear" as const } },
  },
} as const;

// Page transition (after podiumautomation.com): sky then navy layers slide
// up over the page, 0.15s apart; the navy layer lifts off the new page.
// Service pages: the photo coming out of its motion blur as it scrolls in
export const focusIn = { duration: 1.2, ease: [0.22, 1, 0.36, 1] as const, delay: 0.15 } as const;

export const pageTransition = {
  // podiumautomation.com: layers slide up one after another (ease in) to
  // cover; the top layer slides off the top (ease out) as the page rises
  cover: 0.95,
  stagger: 0.15,
  coverEase: [0.32, 0, 0.67, 0] as const,
  reveal: 0.95,
  revealDelay: 0.16,
  revealEase: [0.33, 1, 0.68, 1] as const,
  /** how far the new page rises into place, px */
  rise: 100,
  photoWait: 0.9, // s at most to wait for the next hero's photo, in the hub zoom
  giveUp: 8, // s before falling back to a plain page load
} as const;

// From a pill on the All Services hub into that service's page: in on the whole
// pill with the photo gone soft behind it, then back out as it draws in to the
// new page's square tile.
export const hubZoom = {
  in: { duration: 0.85, ease: [0.6, 0, 0.3, 1] as const },
  out: { duration: 1.1, ease: [0.5, 0, 0.15, 1] as const },
  pill: { share: 0.66, phone: 0.88, max: 1100 }, // its width at the closest point: of the screen's, and at most px
  blur: 22, // px, the photo behind it
  depth: 0.45, // how much of the zoom (as a power) reaches the page behind
  back: 1.35, // the new page's photo starts this much closer
  name: 1.5, // and the tile's name this much larger
  release: 0.5, // of the way out: the words rise and the hub gets ready to branch
} as const;

// A service page's hub branching out: each line runs from the tile, and its
// chip opens as the line lands.
export const hubBranch = {
  delay: 0.25, // s, once the tile is settling
  step: 0.07, // between lines
  line: { duration: 0.65, ease: [0.45, 0, 0.2, 1] as const },
  land: 0.45, // s into its line that a chip starts to open
  chip: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  from: { scale: 0.7, travel: 0.22 }, // a chip's starting size, and how far back toward the tile (of its distance)
} as const;

// About page team carousel: the row slides to the chosen card; a card turns
// over to show its bio.
export const teamCarousel = {
  slide: { duration: 0.7, ease: [0.65, 0, 0.35, 1] as const },
  // bio reveal: sky wipes up, then navy (step each); the text fades in over
  // the last `text` seconds, so everything lands at 2 × step = 0.5s
  wipe: { step: 0.25, text: 0.1, ease: [0.65, 0, 0.35, 1] as const },
} as const;

// Logo mountain motif: the shaded body draws first, then the ridge line above
// it starts when the body is `overlap` of the way through.
export const ridge = {
  draw: 1.4, // per stroke, on scroll
  transitionDraw: 0.45, // per stroke, inside the page transition
  ease: [0.65, 0, 0.35, 1] as const,
  overlap: 0.7,
} as const;

// Legal hero: the stacked ridge bands rise a few artwork units and settle,
// slowly and out of step, so the background barely breathes.
export const ridgeBands = {
  rise: 18, // artwork units (≈10px at 1440)
  period: 9, // seconds per rise-and-settle
  stagger: 1.4, // seconds between bands
} as const;

// next/image quality for photography (allow-listed in next.config.ts).
export const PHOTO_QUALITY = 90;

// Image reveal: photos wipe in top → bottom over the primary navy.
export const imageReveal = {
  duration: 1.1,
  ease: [0.76, 0, 0.24, 1] as const, // strong in-out: a deliberate curtain
  // hero starts with the load sequence, just ahead of the headline
  heroDelay: 0,
} as const;

// ── Comp 2 ─────────────────────────────────────────────────────────────

// Hero: the photo drifts down slower than the page as the hero scrolls
// away (Figma px travelled by the time the hero has left the screen).
export const comp2Hero = {
  depth: { sky: 260 },
} as const;

// Wavy accordion (Industries): panel widths follow an under-damped spring;
// each panel edge bows out in proportion to how fast it is moving.
export const wavyAccordion = {
  stiffness: 170, // per s² (unit mass)
  damping: 19,
  // bow (px of edge bulge at mid-height) per px/s of edge speed …
  bowPerVelocity: 0.045,
  // … capped here, as a fraction of the panel height
  maxBow: 0.09,
  // panel content fades in once the panel is this open (0–1)
  contentFrom: 0.65,
} as const;

// Metrics backdrop bolt: drawn left → right along its centreline as the
// section scrolls in (scroll-linked, spring-smoothed).
export const metricsBolt = {
  offset: ["start 85%", "end end"] as const,
  spring: { stiffness: 120, damping: 30, mass: 0.6 },
} as const;

// Field journey (workstreams as one isometric site): the section pins and
// scroll flies the camera overview → plan → build → operate → overview.
export const fieldJourney = {
  // pinned scroll length, in viewport heights
  length: 3.2,
  // follow-through on the scroll position (no overshoot)
  spring: { stiffness: 170, damping: 28, mass: 0.4 },
  // [start, end] of each camera move, as a share of the pinned scroll;
  // between moves the camera holds on a zone
  moves: {
    enter: [0, 0.1],
    planToBuild: [0.16, 0.4],
    buildToOperate: [0.46, 0.7],
    exit: [0.76, 0.97],
  },
  // mid-flight the camera pulls back to this multiple of the overview scale
  midZoom: 1.2,
  // brightness of the zones that aren't in focus
  dim: 0.4,
  // the plant comes apart over this stretch (Decommission)
  decommission: [0.8, 1],
  // wind-turbine rotor turns over the whole journey
  bladeTurns: 5,
} as const;

// Comp 3 workstream timeline: the centre line draws down with the scroll;
// its tip sits at this fraction of the viewport height, and a card turns
// solid once the tip reaches it.
export const timeline = {
  tipAt: 0.55,
  spring: { stiffness: 220, damping: 32, mass: 0.4 },
  inactiveOpacity: 0.5,
  // card photos open from 200×300 to 280×400 (Figma px) as they come up to
  // the screen centre and stay open after; `reach` is how far before the
  // centre (share of the card's travel through the viewport) it starts
  widen: { from: { w: 200, h: 300 }, to: { w: 280, h: 400 }, reach: 0.22 },
} as const;

// Comp 4 CTA generator: the line-art control-panel door swings out on its
// hinges (degrees) with a soft spring when the generator or button is hovered.
export const generatorDoor = {
  angle: -112,
  spring: { type: "spring", stiffness: 140, damping: 18, mass: 0.9 } as Transition,
} as const;

// CSS mirrors of these tokens (--duration-*, --ease-*) live in globals.css
// for hover/press states that are pure CSS.

// Industry page hero: the site builds up from the ground, step by step, once
// the title is in; turbine rotors turn slowly (see .ps-rotor); the camera
// eases in as the hero scrolls away.
export const industryHero = {
  startDelay: 0.35,
  stepDelay: 0.045,
  /** camera scale reached as the hero scrolls out (homepage-style drift in) */
  zoom: 1.18,
} as const;

// Industry page layer stack: clicking a rail stop glides to that step (s).
export const layerStack = {
  jump: 1.1,
} as const;

// All Services hero hub (after the client's recording, slowed and thinned out
// on request): about three beams at a time leave the tile out of step and take
// the same time to reach a chip whatever the distance; the chip snaps alight, holds, then fades (--hub-fade in CSS).
export const heroHub = {
  startDelay: 1.1, // s, once the hub has built in
  lit: 0.45, // s a chip stays alight
  beam: {
    travel: 1.9, // s from tile to chip
    every: [0.5, 0.72] as const, // s between departures
    most: 3, // beams travelling at once
    rest: 2.7, // s from one departure before the same line can fire again
    tail: { share: 0.34, min: 36, max: 96 }, // px of trail behind the head
  },
} as const;

// Project heroes' sky (RisingSky), in shares of the screen's height.
export const risingSky = {
  from: 0.3, // the navy holds this far down on arrival
  below: 0.55, // the fade ends this far under the sky's own foot, then climbs to it
  depth: 0.7, // its length once it has climbed
  bow: [0.1, 0.32] as const, // how far the bands' ends ride above their middle, on arrival and climbed
  bowMax: 0.26, // of the width, for narrow screens
  lift: 0.4, // px it goes on climbing per px scrolled
} as const;
