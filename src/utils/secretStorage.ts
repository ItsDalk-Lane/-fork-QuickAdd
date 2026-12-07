import type { App } from "obsidian";
import { log } from "../logger/logManager";
import { t } from "../i18n";

/**
 * Reads one entry from Obsidian's SecretStorage. Null when the entry is
 * missing, when this Obsidian has no SecretStorage, or when reading fails; a
 * failure is logged as a warning naming `description`.
 */
export async function readSecretStorageEntry(
	app: App | undefined,
	name: string,
	description = t("errors.secretStorageEntry"),
): Promise<string | null> {
	const secretStorage = app?.secretStorage;
	if (!secretStorage?.getSecret) return null;

	try {
		return await Promise.resolve(secretStorage.getSecret(name));
	} catch (error) {
		log.logWarning(
			t("errors.secretStorageReadFailed", {
				description,
				name,
				error: (error as Error)?.message ?? String(error),
			}),
		);
		return null;
	}
}
