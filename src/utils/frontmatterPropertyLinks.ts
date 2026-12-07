import type { App, TFile } from "obsidian";
import { processNoteFrontMatter } from "./noteContent";
import { log } from "../logger/logManager";
import {
	DEFAULT_FRONTMATTER_HANDLING,
	type FrontmatterHandling,
} from "../types/linkPlacement";
import { getOwnerDocument } from "./activeWindow";
import { t } from "../i18n";

/** Handling names for the error text, resolved at use time so they follow the locale. */
function frontmatterHandlingLabel(handling: FrontmatterHandling): string {
	switch (handling) {
		case "alwaysAppend":
			return t("choiceBuilder.appendLink.handlingAlwaysAppend");
		case "createProperty":
			return t("choiceBuilder.appendLink.handlingCreateProperty");
		case "error":
			return t("choiceBuilder.appendLink.handlingError");
	}
}

const TYPED_PROPERTY_INPUT_SELECTOR = [
	'input[type="number"]',
	'input[type="date"]',
	'input[type="datetime-local"]',
	'input[type="time"]',
	'input[type="month"]',
	'input[type="checkbox"]',
].join(", ");

export interface FrontmatterPropertyTarget {
	file: TFile;
	key: string;
}

type MarkdownPropertyView = {
	containerEl?: HTMLElement;
	file?: TFile | null;
};

export function getFocusedPropertyTarget(
	app: App,
): FrontmatterPropertyTarget | null {
	for (const leaf of app.workspace.getLeavesOfType("markdown")) {
		const view = leaf.view as MarkdownPropertyView;
		if (!view.containerEl || !view.file || view.file.extension !== "md") {
			continue;
		}

		try {
			const focused = getOwnerDocument(view.containerEl).activeElement;
			if (!focused || !view.containerEl.contains(focused)) continue;
			if (!focused.closest(".metadata-property-value")) continue;
			if (focused.matches(TYPED_PROPERTY_INPUT_SELECTOR)) continue;

			const row = focused.closest(".metadata-property");
			const key = row?.getAttribute("data-property-key");
			if (!key) continue;

			return { file: view.file, key };
		} catch {
			continue;
		}
	}

	return null;
}

export function appendFrontmatterPropertyLinkValue(
	frontmatter: Record<string, unknown>,
	propertyKey: string,
	linkText: string,
): void {
	const requestedKey = propertyKey.trim();
	if (!requestedKey) {
		throw new Error(t("errors.appendLinkEmptyPropertyKey"));
	}

	const key = resolveFrontmatterPropertyKey(frontmatter, requestedKey);
	const existing = frontmatter[key];
	if (Array.isArray(existing)) {
		existing.push(linkText);
		return;
	}

	if (existing === undefined || existing === null || existing === "") {
		frontmatter[key] = linkText;
		return;
	}

	if (typeof existing === "string") {
		frontmatter[key] = `${existing} ${linkText}`;
		return;
	}

	throw new Error(
		t("errors.appendLinkPropertyScalarValue", {
			key,
			type: typeof existing,
		}),
	);
}

export function appendConfiguredFrontmatterPropertyLinkValue(
	frontmatter: Record<string, unknown>,
	propertyKey: string,
	linkText: string,
	frontmatterHandling: FrontmatterHandling = DEFAULT_FRONTMATTER_HANDLING,
): void {
	const requestedKey = propertyKey.trim();
	if (!requestedKey) {
		throw new Error(t("errors.appendLinkEmptyPropertyKey"));
	}

	const key = resolveFrontmatterPropertyKey(frontmatter, requestedKey);
	const existing = frontmatter[key];
	if (Array.isArray(existing)) {
		existing.push(linkText);
		return;
	}

	if (existing === null || existing === "") {
		frontmatter[key] = [linkText];
		return;
	}

	if (existing === undefined) {
		if (frontmatterHandling === "error") {
			throw new Error(t("errors.appendLinkPropertyMissing", { key }));
		}
		frontmatter[key] = [linkText];
		return;
	}

	if (typeof existing === "object") {
		throw new Error(t("errors.appendLinkPropertyObjectValue", { key }));
	}

	if (frontmatterHandling !== "alwaysAppend") {
		throw new Error(
			t("errors.appendLinkPropertyNotList", {
				key,
				mode: frontmatterHandlingLabel(frontmatterHandling),
				alwaysAppend: frontmatterHandlingLabel("alwaysAppend"),
			}),
		);
	}

	frontmatter[key] = [existing, linkText];
}

function resolveFrontmatterPropertyKey(
	frontmatter: Record<string, unknown>,
	propertyKey: string,
): string {
	propertyKey = propertyKey.trim();
	if (!propertyKey) {
		throw new Error(t("errors.appendLinkEmptyPropertyKey"));
	}
	const normalizedPropertyKey = normalizePropertyKey(propertyKey);
	const matchingKeys = Object.keys(frontmatter).filter(
		(key) => normalizePropertyKey(key) === normalizedPropertyKey,
	);

	if (matchingKeys.length > 1) {
		throw new Error(
			t("errors.appendLinkPropertyAmbiguousKey", { key: propertyKey }),
		);
	}

	return matchingKeys[0] ?? propertyKey;
}

function normalizePropertyKey(propertyKey: string): string {
	return propertyKey.trim().toLowerCase();
}

export async function appendLinkToFrontmatterProperty(
	app: App,
	target: FrontmatterPropertyTarget,
	fileToLink: TFile,
): Promise<boolean> {
	const linkText = app.fileManager.generateMarkdownLink(
		fileToLink,
		target.file.path,
	);

	try {
		await processNoteFrontMatter(app, target.file, (frontmatter) => {
			appendFrontmatterPropertyLinkValue(frontmatter, target.key, linkText);
		});
		return true;
	} catch (error) {
		log.logError(
			`QuickAdd: created the file but could not append the link to frontmatter property '${target.key}' in '${target.file.path}': ${
				error instanceof Error ? error.message : String(error)
			}`,
		);
		return false;
	}
}
