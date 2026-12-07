<script lang="ts">
import SettingItem from "../../components/SettingItem.svelte";
import Dropdown from "../../components/Dropdown.svelte";
import Toggle from "../../components/Toggle.svelte";
import { normalizeFileOpening } from "../../../utils/fileOpeningDefaults";
import { openLocationOptions, splitDirectionOptions } from "../fileOpeningOptions";
import type { FileOpeningSettings, FileViewMode2, OpenLocation } from "../../../types/fileOpening";
import { t } from "../../../i18n";

/**
 * Conditional rows (split direction, focus toggle) are reactive `{#if}` blocks.
 */
let {
	fileOpening = $bindable(),
	contextLabel,
}: {
	fileOpening: FileOpeningSettings;
	contextLabel: "captured" | "created";
} = $props();

// This section only mounts when Open is enabled. An imported or legacy choice
// can reach here with a missing or partial fileOpening, so normalize at init,
// before the template dereferences .location/.mode.
fileOpening = normalizeFileOpening(fileOpening);

const modeOptions = [
	{ value: "source", label: t("choiceBuilder.fileOpening.viewModeSource") },
	{ value: "preview", label: t("choiceBuilder.fileOpening.viewModePreview") },
	{ value: "live", label: t("choiceBuilder.fileOpening.viewModeLivePreview") },
	{ value: "default", label: t("choiceBuilder.fileOpening.viewModeDefault") },
];

const modeValue = $derived(
	typeof fileOpening.mode === "string" ? (fileOpening.mode as string) : "default",
);

const contextText = $derived(
	contextLabel === "captured"
		? t("choiceBuilder.fileOpening.contextCaptured")
		: t("choiceBuilder.fileOpening.contextCreated"),
);
</script>

<SettingItem
	name={t("choiceBuilder.fileOpening.location")}
	desc={t("choiceBuilder.fileOpening.locationDesc", { context: contextText })}
>
	{#snippet control()}
		<Dropdown
			value={fileOpening.location}
			options={openLocationOptions}
			onchange={(value) => (fileOpening.location = value as OpenLocation)}
		/>
	{/snippet}
</SettingItem>

{#if fileOpening.location === "split"}
	<SettingItem
		name={t("macro.splitDirection.name")}
		desc={t("macro.splitDirection.desc")}
	>
		{#snippet control()}
			<Dropdown
				value={fileOpening.direction}
				options={splitDirectionOptions}
				onchange={(value) =>
					(fileOpening.direction = value as FileOpeningSettings["direction"])}
			/>
		{/snippet}
	</SettingItem>
{/if}

<SettingItem
	name={t("choiceBuilder.fileOpening.viewMode")}
	desc={t("choiceBuilder.fileOpening.viewModeDesc")}
>
	{#snippet control()}
		<Dropdown
			value={modeValue}
			options={modeOptions}
			onchange={(value) => (fileOpening.mode = value as FileViewMode2)}
		/>
	{/snippet}
</SettingItem>

{#if fileOpening.location !== "reuse"}
	<SettingItem
		name={t("choiceBuilder.fileOpening.focus")}
		desc={t("choiceBuilder.fileOpening.focusDesc")}
	>
		{#snippet control()}
			<Toggle bind:checked={fileOpening.focus} />
		{/snippet}
	</SettingItem>
{/if}
