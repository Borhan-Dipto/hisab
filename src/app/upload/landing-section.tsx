import { STRINGS } from "./i18n";
import type { Locale } from "./i18n";

export interface LandingSectionProps {
  locale: Locale;
}

/**
 * The explainer a stranger sees before ever touching a file: what problem hisab solves, and the
 * three-step flow (upload → check the mapping → see what's owed) that turns into the real upload
 * screen just below it. Plain semantic markup only — headings and paragraphs, an ordered list for
 * the steps — so it needs no keyboard handling of its own and reads correctly with a screen reader.
 */
export function LandingSection({ locale }: LandingSectionProps) {
  const t = STRINGS[locale];
  const steps: { title: string; body: string }[] = [
    { title: t.landingStep1Title, body: t.landingStep1Body },
    { title: t.landingStep2Title, body: t.landingStep2Body },
    { title: t.landingStep3Title, body: t.landingStep3Body },
  ];

  return (
    <section aria-labelledby="landing-problem-heading" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 id="landing-problem-heading" className="text-sm font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
          {t.landingProblemHeading}
        </h2>
        <p className="max-w-prose text-neutral-700 dark:text-neutral-300">{t.landingProblemBody}</p>
      </div>

      <div className="flex flex-col gap-3">
        <h2 id="landing-steps-heading" className="text-sm font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
          {t.landingStepsHeading}
        </h2>
        <ol aria-labelledby="landing-steps-heading" className="grid gap-3 sm:grid-cols-3">
          {steps.map((step) => (
            <li
              key={step.title}
              className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
            >
              <h3 className="font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-300">{step.body}</p>
            </li>
          ))}
        </ol>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">{t.landingPrivacyNote}</p>
      </div>
    </section>
  );
}
