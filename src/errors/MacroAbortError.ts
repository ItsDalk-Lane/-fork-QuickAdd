import { t } from "../i18n";

export class MacroAbortError extends Error {
	constructor(message?: string) {
		super(message || t("macroAbort.macroPrefix"));
		this.name = "MacroAbortError";
	}
}
