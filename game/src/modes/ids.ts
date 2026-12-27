export const MODE_IDS = ['tdm', 'tri', 'ffa'] as const
export type Mode = (typeof MODE_IDS)[number]
