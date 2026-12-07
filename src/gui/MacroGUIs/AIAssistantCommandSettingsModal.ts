import type { App } from "obsidian";
import { Setting, TextAreaComponent, debounce } from "obsidian";
import { mountSystemPromptLiteralNote } from "../ai/systemPromptLiteralNote";
import type { IAIAssistantCommand } from "src/types/macros/QuickCommands/IAIAssistantCommand";
import { GenericTextSuggester } from "../suggesters/genericTextSuggester";
import { getMarkdownFilesInFolder } from "src/utils/vaultQueries";
import { settingsStore } from "src/settingsStore";
import GenericInputPrompt from "../GenericInputPrompt/GenericInputPrompt";
import { estimateTokenCount } from "src/ai/tokenEstimator";
import { addSamplingParamSettings } from "./samplingParamSettings";
import { t } from "../../i18n";
import { populateModelDropdown } from "../modelSelect";
import { activeModelRef } from "src/ai/Provider";
import { SettingsDialogModal } from "./SettingsDialogModal";

/** Edits a working copy of the step; Save resolves it, anything else resolves null. */
export class AIAssistantCommandSettingsModal extends SettingsDialogModal<IAIAssistantCommand> {
	private readonly settings: IAIAssistantCommand;
	private showAdvancedSettings = false;
	private promptTemplateSuggester: GenericTextSuggester | null = null;

	private get systemPromptTokenLength(): number {
		// The estimate is provider-agnostic.
		return estimateTokenCount(this.settings.systemPrompt);
	}

	constructor(app: App, command: IAIAssistantCommand) {
		super(app);

		// Spread, not structuredClone: the command is a Svelte $state proxy when
		// edited from the macro command list, and structuredClone throws on one.
		this.settings = {
			...command,
			promptTemplate: { ...command.promptTemplate },
			modelParameters: { ...command.modelParameters },
		};

		this.open();
		this.display();
	}

	protected save(): IAIAssistantCommand {
		return this.settings;
	}

	private display(): void {
		const header = this.contentEl.createEl("h2");
		header.addClass("qa-clickable-modal-title");

		// Rename affordance is a real <button> (keyboard operable: Enter/Space) inside
		// the heading, so the <h2> keeps its heading role for screen readers.
		const renameButton = header.createEl("button", {
			cls: "qa-rename-title-button",
			text: t("ai.settingsHeader", { name: this.settings.name }),
			attr: { type: "button", "aria-label": `Rename ${this.settings.name}` },
		});

		renameButton.addEventListener("click", () => {
			void (async () => {
				try {
					const newName = await GenericInputPrompt.Prompt(
						this.app,
						t("macro.newName"),
						this.settings.name,
						this.settings.name
					);

					if (newName && newName !== this.settings.name) {
						this.settings.name = newName;
						this.reload();
					}
				} catch {
					// No new name, so the modal keeps the current command name.
				}
			})();
		});

		this.addPromptTemplateSetting(this.contentEl);

		this.addModelSetting(this.contentEl);
		this.addOutputVariableNameSetting(this.contentEl);

		this.addShowAdvancedSettingsToggle(this.contentEl);

		if (this.showAdvancedSettings) {
			addSamplingParamSettings(
				this.contentEl,
				this.settings.modelParameters,
				activeModelRef(this.settings.model, this.settings.modelRef) ??
					this.settings.model,
				() => this.reload()
			);
		}

		this.addSystemPromptSetting(this.contentEl);

		this.addSaveCancelButtons();
	}

	private reload(): void {
		this.promptTemplateSuggester?.destroy();
		this.contentEl.empty();

		this.display();
	}

	onClose(): void {
		super.onClose();
		this.promptTemplateSuggester?.destroy();
		this.promptTemplateSuggester = null;
	}

	addPromptTemplateSetting(container: HTMLElement) {
		const promptTemplatesFolder =
			settingsStore.getState().ai.promptTemplatesFolderPath;
		const promptTemplateFiles = getMarkdownFilesInFolder(
			this.app,
			promptTemplatesFolder
		).map((f) => f.name);

		new Setting(container)
			.setName(t("macro.promptTemplate.name"))
			.setDesc(t("macro.promptTemplate.desc"))
			.addToggle((toggle) => {
				toggle.setValue(this.settings.promptTemplate.enable);
				toggle.onChange((value) => {
					this.settings.promptTemplate.enable = value;
				});
			})
			.addText((text) => {
				text.setValue(this.settings.promptTemplate.name).onChange(
					(value) => {
						this.settings.promptTemplate.name = value;
					}
				);

				this.promptTemplateSuggester = new GenericTextSuggester(
					this.app,
					text.inputEl,
					promptTemplateFiles
				);
			});
	}

	addModelSetting(container: HTMLElement) {
		new Setting(container)
			.setName(t("macro.aiModel.name"))
			.setDesc(t("macro.aiModel.desc"))
			.addDropdown((dropdown) => {
				populateModelDropdown(dropdown, this.settings, (selection) => {
					this.settings.model = selection.model;
					this.settings.modelRef = selection.modelRef;

					this.reload();
				});
			});
	}

	addOutputVariableNameSetting(container: HTMLElement) {
		new Setting(container)
			.setName(t("macro.outputVariableName.name"))
			.setDesc(t("macro.outputVariableName.desc"))
			.addText((text) => {
				text.setValue(this.settings.outputVariableName).onChange(
					(value) => {
						this.settings.outputVariableName = value;
					}
				);
			});
	}

	addSystemPromptSetting(contentEl: HTMLElement) {
		new Setting(contentEl)
			.setName(t("macro.systemPrompt.name"))
			.setDesc(t("macro.systemPrompt.desc"));

		const container = this.contentEl.createDiv();
		const tokenCount = container.createSpan({
			cls: "qa-ai-token-count",
		});
		const tokenCountNote = container.createDiv({
			text: t("macro.estimatedLocally"),
			cls: "qa-ai-token-note",
		});

		container.appendChild(tokenCount);
		container.appendChild(tokenCountNote);

		const textAreaComponent = new TextAreaComponent(contentEl);
		textAreaComponent.inputEl.addClass("qa-ai-prompt-textarea");
		// Appended to contentEl rather than the Setting's controlEl (it needs the
		// full modal width), so nothing associates it with the name above.
		textAreaComponent.inputEl.setAttribute("aria-label", t("macro.systemPromptAria"));

		// No format preview and no `{{` token autocomplete here: the system prompt
		// is sent to the model verbatim (see mountSystemPromptLiteralNote). The
		// token count above is already computed on the raw string, which is the
		// same admission.
		const updateLiteralNote = mountSystemPromptLiteralNote(
			contentEl,
			textAreaComponent.inputEl,
			this.settings.systemPrompt ?? "",
		);

		const updateTokenCount = debounce(() => {
			tokenCount.innerText = `Estimated tokens: ${this.systemPromptTokenLength}`;
		}, 50);

		textAreaComponent
			.setValue(this.settings.systemPrompt)
			.onChange((value) => {
				this.settings.systemPrompt = value;
				updateLiteralNote(value);
				updateTokenCount();
			});

		updateTokenCount();
	}

	addShowAdvancedSettingsToggle(container: HTMLElement) {
		new Setting(container)
			.setName(t("macro.showAdvancedSettings"))
			.setDesc(t("macro.advancedSettings.desc"))
			.addToggle((toggle) => {
				toggle.setValue(this.showAdvancedSettings);
				toggle.onChange((value) => {
					this.showAdvancedSettings = value;
					this.reload();
				});
			});
	}
}
