export type PauseGateCopy = {
  title: string;
  durationLabel: (formattedDuration: string) => string;
  pageLabel: (pageCount: number) => string;
  continueLabel: string;
  doneLabel: string;
};

export const PAUSE_GATE_COPY: PauseGateCopy = {
  title: 'Keep going?',
  durationLabel: (formattedDuration: string) =>
    `You've been on LinkedIn for ${formattedDuration}.`,
  pageLabel: (pageCount: number) => `Page ${pageCount}`,
  continueLabel: 'Keep going',
  doneLabel: 'Done for now'
};

export type Quote = {
  text: string;
  attr: string;
};

const QUOTES: Quote[] = [
  { text: "How we spend our days is, of course, how we spend our lives.", attr: "Annie Dillard" },
  { text: "Attention is the rarest and purest form of generosity.", attr: "Simone Weil" },
  { text: "The price of anything is the amount of life you exchange for it.", attr: "Thoreau" },
  { text: "Almost everything will work again if you unplug it for a few minutes. Including you.", attr: "Anne Lamott" },
  { text: "Tell me, what is it you plan to do with your one wild and precious life?", attr: "Mary Oliver" },
  { text: "We do not ride on the railroad; it rides upon us.", attr: "Thoreau" },
  { text: "The ability to simplify means to eliminate the unnecessary so that the necessary may speak.", attr: "Hans Hofmann" },
  { text: "Your mind is for having ideas, not holding them.", attr: "David Allen" },
];

export function formatHumanTime(elapsedMs: number): string {
  const totalMinutes = Math.floor(elapsedMs / 60_000);

  if (totalMinutes < 1) return 'less than a minute';
  if (totalMinutes === 1) return '1 minute';
  if (totalMinutes < 60) return `${totalMinutes} minutes`;

  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const hourStr = hours === 1 ? '1 hour' : `${hours} hours`;

  if (mins === 0) return hourStr;
  const minStr = mins === 1 ? '1 minute' : `${mins} minutes`;
  return `${hourStr}, ${minStr}`;
}

export function getQuote(pageIndex: number): Quote {
  return QUOTES[pageIndex % QUOTES.length];
}

export type PageDescriptor = {
  page: number;
  state: 'visited' | 'current' | 'future';
  opacity: number;
};

export function buildPaginationRange(currentPage: number): PageDescriptor[] {
  const totalVisible = Math.min(5 + currentPage, 10);
  const result: PageDescriptor[] = [];

  for (let i = 1; i <= totalVisible; i++) {
    if (i < currentPage) {
      result.push({ page: i, state: 'visited', opacity: 1 });
    } else if (i === currentPage) {
      result.push({ page: i, state: 'current', opacity: 1 });
    } else {
      const distance = i - currentPage;
      const opacity = Math.max(0.12, 0.7 - distance * 0.09);
      result.push({ page: i, state: 'future', opacity });
    }
  }

  return result;
}
