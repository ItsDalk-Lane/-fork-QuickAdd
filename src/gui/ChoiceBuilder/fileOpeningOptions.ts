import type { FileOpeningSettings, OpenLocation } from "../../types/fileOpening";
import { t } from "../../i18n";

// Shared by the Template/Capture builders and the macro "Open file" step, so the
// two places that set where a file opens offer the same choices under the same names.
//
// `label` is a getter so it resolves through t() at access time: these arrays are
// module-level constants evaluated before main.ts calls setLocale(), so a plain
// string literal would freeze the English fallback.

export const openLocationOptions: { value: OpenLocation; label: string }[] = [
	{ value: "reuse", get label() { return t("openFile.whereToOpen.reuse"); } },
	{ value: "tab", get label() { return t("openFile.whereToOpen.tab"); } },
	{ value: "split", get label() { return t("openFile.whereToOpen.split"); } },
	{ value: "window", get label() { return t("openFile.whereToOpen.window"); } },
	{ value: "left-sidebar", get label() { return t("openFile.whereToOpen.leftSidebar"); } },
	{ value: "right-sidebar", get label() { return t("openFile.whereToOpen.rightSidebar"); } },
];

export const splitDirectionOptions: {
	value: FileOpeningSettings["direction"];
	label: string;
}[] = [
	{ value: "vertical", get label() { return t("openFile.splitDirection.right"); } },
	{ value: "horizontal", get label() { return t("openFile.splitDirection.down"); } },
];
