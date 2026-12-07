import { t } from "../i18n";

/** The one-page form's title when the caller gives none, resolved at call time so it follows the locale. */
export function defaultOnePageFormTitle(): string {
	return t("onePageInput.provideInputs");
}

export interface OnePageFormHeader {
	title?: string;
	description?: string;
}

function nonBlank(value: unknown): string | undefined {
	if (typeof value !== "string") return undefined;
	return value.trim() || undefined;
}

export function sanitizeOnePageFormHeader(
	input: unknown,
): OnePageFormHeader | undefined {
	if (!input || typeof input !== "object") return undefined;
	const record = input as Record<string, unknown>;
	const title = nonBlank(record.title);
	const description = nonBlank(record.description);
	if (!title && !description) return undefined;
	const header: OnePageFormHeader = {};
	if (title) header.title = title;
	if (description) header.description = description;
	return header;
}
