import { settingsStore } from "src/settingsStore";
import { t } from "../i18n";

/**
 * Throws when the user turned online features off. Every outbound AI request
 * and model lookup checks this before touching the network.
 */
export function assertOnlineFeaturesEnabled(
	message = t("errors.onlineFeaturesDisabled"),
): void {
	if (settingsStore.getState().disableOnlineFeatures) throw new Error(message);
}
