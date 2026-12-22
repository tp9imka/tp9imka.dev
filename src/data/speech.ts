// Generated from my lab's raw answers, not typed by hand. Real, unedited output of my own small speech model.
// Twelve saved versions of one continuous training, from random weights. More training data was added at 5,000 h and 8,000 h.
// error = wrong words per 100 on the FLEURS test sentences (647 English, 428 Arabic), offline scoring, lower is better.
// Audio and reference text: FLEURS, CC BY 4.0. Both sentences were picked because the change is easy to see.
export type Lang = 'en' | 'ar';
export type Version = { hours: number; heard: string; error: Record<Lang, number>; text: Record<Lang, string> };

export const spoken: Record<Lang, { audio: string; seconds: number; text: string }> = {
  en: { audio: '/speech/en.m4a', seconds: 8.34, text: "Accepted were Aristotle's views on all matters of science, including psychology." },
  ar: { audio: '/speech/ar.m4a', seconds: 6.6, text: "وهي طريقة هامة للتمييز بين بعض الأفعال وأسماء الأشياء." },
};

/** Loudness of the English recording, 0-100, evenly spaced over the whole clip. */
export const wave = [1,1,1,2,2,2,1,2,2,2,2,3,2,3,34,48,40,95,17,41,15,26,34,45,46,40,56,43,23,23,43,33,17,26,25,6,100,99,52,54,32,21,17,18,36,28,14,8,29,24,3,45,32,24,42,43,38,18,37,47,32,47,49,32,14,13,5,3,2,2,2,2,2,3,2,2,2,2,2,2,2,2,2,2];

/** Between 8,000 h and 9,000 h the average got better, but this many of the 647 English sentences got worse. */
export const gotWorse = 194;
export const sentences = 647;

export const versions: Version[] = [
  { hours: 2000, heard: "air models", error: { en: 52.29, ar: 52.27 },
    text: { en: "except it were air models views on all matters of science including sacolity",
      ar: "وهي تريقا هم للتمين بعد الأفعال وإثمان أشياء" } },
  { hours: 6000, heard: "eric stout", error: { en: 37.72, ar: 30.66 },
    text: { en: "accepted were eric stout views on all matters of science including psychology",
      ar: "وهي طريقة هم للتميز بين بعض الأفعال وأثناء الأشياء" } },
  { hours: 8000, heard: "aristotles", error: { en: 37.21, ar: 24.89 },
    text: { en: "excepted were aristotles fees on all matters of science including psychology",
      ar: "وهي طريقة هاامة للتميز بين بعض الأفعال وأسماء الأشياء" } },
  { hours: 9000, heard: "irish stattles", error: { en: 31.55, ar: 21.32 },
    text: { en: "accepted were irish stattles fus on all madders of science including psychology",
      ar: "وهي طريقة همة للتميز بين بعض الأفعال وأسماء الأشياء" } },
  { hours: 11000, heard: "whereasttlsus", error: { en: 30.98, ar: 19.71 },
    text: { en: "accepted whereasttlsus on all matters of science including psychology",
      ar: "وهي طريقة هامة للتميز بين بعض الأفعال وأسماء الأشياء" } },
  { hours: 13000, heard: "airist", error: { en: 31.62, ar: 16.83 },
    text: { en: "accepted were airist views on all matters of science including psychology",
      ar: "وهي طريقة هامة للتميز بين بعض الأفعال وأثناء الأشياء" } },
  { hours: 16000, heard: "wherestadals", error: { en: 29.67, ar: 15.67 },
    text: { en: "accepted wherestadals fused on all matters of science including psychology",
      ar: "وهي طريقة هامة للتميز بين بعض الأفعال وأسماء الأشياء" } },
  { hours: 20000, heard: "aristotles", error: { en: 28.49, ar: 14.59 },
    text: { en: "accepted were aristotles views on all matters of science including psychology",
      ar: "وهي طريقة هامة للتميز بين بعض الأفعال وأسماء الأشياء" } },
  { hours: 25000, heard: "errorstattles", error: { en: 25.06, ar: 13.37 },
    text: { en: "accepted were errorstattles fus on all matters of science including psychology",
      ar: "وهي طريقة هامة للتمييز بين بعض الأفعال وأثناء الأشياء" } },
  { hours: 30000, heard: "aristotle's", error: { en: 25.39, ar: 12.75 },
    text: { en: "accepted where aristotle's views on all matters of science including psychology",
      ar: "وهي طريقة هامة للتمييز بين بعض الأفعال وأسماء الأشياء" } },
  { hours: 35000, heard: "aristotle's", error: { en: 23.11, ar: 11.83 },
    text: { en: "accepted were aristotle's views on all matters of science including psychology",
      ar: "وهي طريقة هامة للتمييز بين بعض الأفعال وأسماء الأشياء" } },
  { hours: 40000, heard: "aristotle's", error: { en: 23.4, ar: 11.76 },
    text: { en: "accepted were aristotle's views on all matters of science including psychology",
      ar: "وهي طريقة هامة للتمييز بين بعض الأفعال وأسماء الأشياء" } },
];
