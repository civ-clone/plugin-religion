import { escape } from '@civ-clone/ui-widgets/lib/html';
import { t } from 'i18next';

/** A belief's name, as the add-on's translations have it. */
export const beliefName = (belief: string): string =>
  t(`Belief.name.${belief}`, { defaultValue: belief });

/** A belief's kind, as the worker sends a choice's picks: null for a belief of none, as before beliefs had kinds. */
export type BeliefKind = 'founder' | 'follower' | 'enhancer' | null;

// What the worker sends of a question or an offer that asks for beliefs: each kind's beliefs as a key of its own, as
//  classes are sent, and the kind of each one to choose (`picks`).
export type BeliefChoiceAction = {
  beliefs?: { _: string }[];
  enhancerBeliefs?: { _: string }[];
  followerBeliefs?: { _: string }[];
  founderBeliefs?: { _: string }[];
  picks?: BeliefKind[];
};

// Each choice's radio groups are named apart from every other window's.
let choices = 0;

/**
 * Enter on a choice in `body` (a religion or a belief) does what the window's main button does, as Enter on that button
 *  does. Without it, Enter on a radio reaches the window, which only closes, leaving a question unanswered. One held down
 *  since before the window opened, or that ends what's being composed, answers nothing.
 */
export const enterConfirms = (body: HTMLElement, confirm: () => void): void =>
  body.addEventListener('keydown', (event: KeyboardEvent) => {
    if (
      event.key !== 'Enter' ||
      (event.target as Element | null)?.tagName !== 'INPUT'
    ) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (!event.repeat && !event.isComposing) {
      confirm();
    }
  });

/** The beliefs offered of `kind`, by their classes' names: those of no kind are those of none of the others. */
export const beliefsOfKind = (
  action: BeliefChoiceAction,
  kind: BeliefKind
): string[] => {
  const names = (list?: { _: string }[]): string[] =>
      (list ?? []).map(({ _ }) => _),
    kinded = [
      ...names(action.founderBeliefs),
      ...names(action.followerBeliefs),
      ...names(action.enhancerBeliefs),
    ];

  return kind === 'founder'
    ? names(action.founderBeliefs)
    : kind === 'follower'
    ? names(action.followerBeliefs)
    : kind === 'enhancer'
    ? names(action.enhancerBeliefs)
    : names(action.beliefs).filter((belief) => !kinded.includes(belief));
};

/**
 * The picks a choice asks for: as the worker sends them, or, from a worker from before beliefs had kinds, one belief of
 *  none where any is offered.
 */
export const picksOf = (action: BeliefChoiceAction): BeliefKind[] =>
  action.picks ?? ((action.beliefs ?? []).length > 0 ? [null] : []);

/**
 * A group of radio buttons for each pick, each belief with what it does beneath it, the first not taken by an earlier
 *  group of its kind chosen to begin with; and how to read what is chosen. Read it before the window closes: the
 *  modern chrome's fade-out copies the window, radios and all, and the copy's checked radio joins this one's group and
 *  unchecks it (web-renderer#1939).
 */
export const beliefChoices = (
  action: BeliefChoiceAction,
  // What each group is headed with: by its kind, or none, where the window's own words ask for the belief.
  legend: ((kind: BeliefKind, again: boolean) => string) | null = (
    kind,
    again
  ) =>
    t(`Actions.ChooseBelief.${kind ?? 'any'}`, {
      context: again ? 'again' : undefined,
    })
): {
  html: string;
  chosen: (body: HTMLElement) => string[];
  bind: (body: HTMLElement) => void;
} => {
  const picks = picksOf(action),
    id = ++choices,
    groups = picks.map((kind, index) => {
      const offered = beliefsOfKind(action, kind),
        // The how-manyth of its kind this pick is: a second follower starts on the second belief. One past as many as
        //  are offered of its kind asks for none, as the worker takes as many as there are.
        nth = picks.slice(0, index).filter((pick) => pick === kind).length,
        beliefs = nth < offered.length ? offered : [],
        name = `belief-choice-${id}-${index}`;

      return {
        name,
        kind,
        beliefs,
        nth,
        html:
          beliefs.length === 0
            ? ''
            : `<fieldset class="religion-belief-choices"${
                legend === null
                  ? ` aria-label="${escape(t('Actions.ChooseBelief.label'))}"`
                  : ''
              }>${
                legend === null
                  ? ''
                  : `<legend>${escape(legend(kind, nth > 0))}</legend>`
              }${beliefs
                .map(
                  (belief, beliefIndex) =>
                    `<label class="religion-belief-choice"><input type="radio" name="${name}" value="${escape(
                      belief
                    )}"${
                      beliefIndex === nth ? ' checked' : ''
                    }><span><strong>${escape(
                      beliefName(belief)
                    )}</strong> ${escape(
                      t(`Belief.text.${belief}`, { defaultValue: '' })
                    )}</span></label>`
                )
                .join('')}</fieldset>`,
      };
    });

  // The belief checked in each group, in order.
  const checked = (body: HTMLElement): (string | null)[] =>
    groups.map(
      ({ name }) =>
        body.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)
          ?.value ?? null
    );

  return {
    html: groups.map(({ html }) => html).join(''),
    chosen: (body) =>
      groups
        .map((group, index) => ({ group, value: checked(body)[index] }))
        .filter(({ group }) => group.beliefs.length > 0)
        .map(({ group, value }) => value ?? group.beliefs[group.nth]!),
    // A belief checked in one group can't be checked in another of its kind, as a religion holds it once: it's
    //  disabled there, each time a choice changes.
    bind: (body) => {
      const update = (event?: Event): void => {
        const values = checked(body),
          changed = groups.findIndex(
            ({ name }) =>
              (event?.target as HTMLInputElement | null)?.name === name
          );

        // The group just changed keeps its choice: another of its kind that had chosen the same moves to the first
        //  belief no group of the kind has.
        groups.forEach(({ name, kind, beliefs }, index) => {
          const clash = groups.some(
            (other, otherIndex) =>
              otherIndex !== index &&
              other.kind === kind &&
              values[otherIndex] === values[index] &&
              (otherIndex === changed || otherIndex < index)
          );

          if (!clash || index === changed) {
            return;
          }

          const free = beliefs.find(
            (belief) =>
              !groups.some(
                (other, otherIndex) =>
                  other.kind === kind && values[otherIndex] === belief
              )
          );

          if (free === undefined) {
            return;
          }

          body
            .querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)
            .forEach((input) => {
              input.checked = input.value === free;
            });
          values[index] = free;
        });

        groups.forEach(({ name, kind }, index) =>
          body
            .querySelectorAll<HTMLInputElement>(`input[name="${name}"]`)
            .forEach((input) => {
              input.disabled = groups.some(
                (other, otherIndex) =>
                  otherIndex !== index &&
                  other.kind === kind &&
                  values[otherIndex] === input.value
              );
            })
        );
      };

      body.addEventListener('change', update);
      update();
    },
  };
};

export default beliefChoices;
