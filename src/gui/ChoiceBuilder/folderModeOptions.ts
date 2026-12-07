import type { FolderMode } from "../../utils/folderMode";
import { t } from "../../i18n";

// `label` / the description strings are resolved through getters or at call time so
// they follow the locale: a module-level literal would be evaluated before
// main.ts calls setLocale() and freeze the English fallback.

export const folderModeOptions: { value: FolderMode; label: string }[] = [
	{ value: "obsidian-default", get label() { return t("choiceBuilder.folderMode.obsidianDefault"); } },
	{ value: "specified", get label() { return t("choiceBuilder.folderMode.specified"); } },
	{ value: "active-file", get label() { return t("choiceBuilder.folderMode.activeFile"); } },
	{ value: "prompt", get label() { return t("choiceBuilder.folderMode.prompt"); } },
];

export const folderModeDescriptions: Record<FolderMode, string> = {
	get "obsidian-default"() {
		return t("choiceBuilder.folderMode.obsidianDefaultDesc");
	},
	get specified() {
		return t("choiceBuilder.folderMode.specifiedDesc");
	},
	get "active-file"() {
		return t("choiceBuilder.folderMode.activeFileDesc");
	},
	get prompt() {
		return t("choiceBuilder.folderMode.promptDesc");
	},
};
