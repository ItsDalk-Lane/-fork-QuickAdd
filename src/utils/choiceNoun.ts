import type { ChoiceType } from "../types/choices/choiceType";
import { t } from "../i18n";

/**
 * What the UI calls a choice of this type: `Multi` is a folder on every
 * user-facing surface. The single source of that vocabulary, so a prompt never
 * asks for a "choice" name right after the user clicked New folder.
 */
export function choiceNoun(type?: ChoiceType): string {
	return t(type === "Multi" ? "common.nounFolder" : "common.nounChoice");
}

/** {@link choiceNoun}, capitalized for the start of a sentence or a heading. */
export function choiceNounCapitalized(type?: ChoiceType): string {
	return t(
		type === "Multi"
			? "common.nounFolderCapitalized"
			: "common.nounChoiceCapitalized",
	);
}
