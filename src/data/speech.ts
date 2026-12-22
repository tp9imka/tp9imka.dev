// Real, unedited output of my own small speech model at eight points of one continuous training.
// The same network from random weights to the end; more training data was added at 5,000 h and 8,000 h.
// Error = average word error rate in percent on the FLEURS test sentences (647 English, 428 Arabic), lower is better.
// The last point averages the last three saved versions; its text comes from the same averaged version.
// Audio and reference text: FLEURS, CC BY 4.0. Both sentences were picked because the change is easy to see.
export type Lang = 'en' | 'ar';
export type Stage = { hours: number; error: Record<Lang, number>; text: Record<Lang, string> };

export const spoken: Record<Lang, { audio: string; seconds: number; text: string }> = {
  en: { audio: '/speech/en.m4a', seconds: 8.34, text: "Accepted were Aristotle's views on all matters of science, including psychology." },
  ar: { audio: '/speech/ar.m4a', seconds: 6.6, text: "وهي طريقة هامة للتمييز بين بعض الأفعال وأسماء الأشياء." },
};

export const stages: Stage[] = [
  { hours: 2000, error: { en: 52.29, ar: 52.27 },
    text: { en: "except it were air models views on all matters of science including sacolity",
      ar: "وهي تريقا هم للتمين بعد الأفعال وإثمان أشياء" } },
  { hours: 6000, error: { en: 37.72, ar: 30.66 },
    text: { en: "accepted were eric stout views on all matters of science including psychology",
      ar: "وهي طريقة هم للتميز بين بعض الأفعال وأثناء الأشياء" } },
  { hours: 8000, error: { en: 37.21, ar: 24.89 },
    text: { en: "excepted were aristotles fees on all matters of science including psychology",
      ar: "وهي طريقة هاامة للتميز بين بعض الأفعال وأسماء الأشياء" } },
  { hours: 9000, error: { en: 31.55, ar: 21.32 },
    text: { en: "accepted were irish stattles fus on all madders of science including psychology",
      ar: "وهي طريقة همة للتميز بين بعض الأفعال وأسماء الأشياء" } },
  { hours: 13000, error: { en: 31.62, ar: 16.83 },
    text: { en: "accepted were airist views on all matters of science including psychology",
      ar: "وهي طريقة هامة للتميز بين بعض الأفعال وأثناء الأشياء" } },
  { hours: 20000, error: { en: 28.49, ar: 14.59 },
    text: { en: "accepted were aristotles views on all matters of science including psychology",
      ar: "وهي طريقة هامة للتميز بين بعض الأفعال وأسماء الأشياء" } },
  { hours: 30000, error: { en: 25.39, ar: 12.75 },
    text: { en: "accepted where aristotle's views on all matters of science including psychology",
      ar: "وهي طريقة هامة للتمييز بين بعض الأفعال وأسماء الأشياء" } },
  { hours: 40000, error: { en: 21.91, ar: 11.26 },
    text: { en: "accepted were aristotle's views on all matters of science including psychology",
      ar: "وهي طريقة هامة للتمييز بين بعض الأفعال وأسماء الأشياء" } },
];
