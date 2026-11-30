/**
 * Conservative safety preset for futterman.js.
 *
 * Opt-in via `createHorde({ preset: 'conservative' })`. The default horde and
 * `defaultConfig` are left untouched. The preset only selects the five safe
 * species (clicker, formFiller, toucher, scroller, typer) and wires exclusion
 * predicates into the clicker (`canClick`) and formFiller (`canFillElement`)
 * so destructive, sensitive or navigational targets are skipped.
 *
 * This is a heuristic filter, not a sandbox: it reduces the risk of accidental
 * data destruction on the page under test, it does not prevent it.
 */

import clicker from './species/clicker';
import formFiller from './species/formFiller';
import toucher from './species/toucher';
import scroller from './species/scroller';
import typer from './species/typer';

const hasAttribute = (el, name) => el && typeof el.hasAttribute === 'function' && el.hasAttribute(name);

const isDisabled = (el) => hasAttribute(el, 'disabled');
const isInert = (el) => hasAttribute(el, 'inert');
const isHiddenInput = (el) => el && el.type === 'hidden';
const isPasswordInput = (el) => el && el.type === 'password';
const isNavigationTarget = (el) => el && el.tagName === 'A' && el.hasAttribute('href') && el.href;
const isSubmitTarget = (el) =>
    el &&
    ((el.tagName === 'BUTTON' && (el.type === 'submit' || !el.hasAttribute('type'))) ||
        (el.tagName === 'INPUT' && el.type === 'submit'));

const destructiveWords = /^(delete|remove|cancel|discard|clear|reset|logout|sign.?out)$/i;
const isDestructiveTarget = (el) => {
    if (!el) return false;
    const text = (el.textContent || el.value || '').toLowerCase().trim();
    return destructiveWords.test(text);
};

/**
 * Returns true when a click should NOT be dispatched to `el`.
 * Covers: disabled, inert, hidden, password, navigation links, submit buttons,
 * and destructive-action buttons/links (delete, reset, cancel, discard, clear,
 * logout, sign out).
 */
export const isExcludedClickTarget = (el) =>
    Boolean(
        isDisabled(el) ||
        isInert(el) ||
        isHiddenInput(el) ||
        isPasswordInput(el) ||
        isNavigationTarget(el) ||
        isSubmitTarget(el) ||
        isDestructiveTarget(el),
    );

/**
 * Returns true when a field should NOT be filled by formFiller.
 * Covers: disabled, inert, hidden and password inputs.
 */
export const isExcludedFillTarget = (el) =>
    Boolean(isDisabled(el) || isInert(el) || isHiddenInput(el) || isPasswordInput(el));

/**
 * Builds the conservative preset species list. Mohawk, Stripe, Daffy (and
 * Electric) are deliberately not included; only the five safe default species
 * are used, each wrapped with the relevant exclusion predicate.
 */
export const conservativePreset = () => ({
    species: [
        // canClick / canFillElement return true for targets that MAY be acted on,
        // so the exclusion predicates are negated here.
        clicker({ canClick: (el) => !isExcludedClickTarget(el) }),
        formFiller({ canFillElement: (el) => !isExcludedFillTarget(el) }),
        toucher(),
        scroller(),
        typer(),
    ],
});
