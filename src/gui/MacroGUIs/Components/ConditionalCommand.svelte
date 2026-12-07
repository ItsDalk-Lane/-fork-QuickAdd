<script lang="ts">
	import IconButton from "../../components/IconButton.svelte";
	import DragHandle from "../../components/DragHandle.svelte";
	import type { IConditionalCommand } from "../../../types/macros/Conditional/IConditionalCommand";
	import { getConditionSummary } from "../../../utils/conditionalHelpers";
	import { commandListOf } from "../../../utils/macroUtils";
	import { t } from "../../../i18n";

	let {
		command,
		startDrag,
		dragDisabled,
		onDeleteCommand,
		onConfigureCondition,
		onEditThenBranch,
		onEditElseBranch,
		onMoveUp,
		onMoveDown,
	}: {
		command: IConditionalCommand;
		startDrag: (event: PointerEvent) => void;
		dragDisabled: boolean;
		onDeleteCommand: (commandId: string) => void;
		onConfigureCondition: (command: IConditionalCommand) => void;
		onEditThenBranch: (command: IConditionalCommand) => void;
		onEditElseBranch: (command: IConditionalCommand) => void;
		onMoveUp?: () => void;
		onMoveDown?: () => void;
	} = $props();

	const summary = $derived(getConditionSummary(command.condition));
	// Count only an actual list of commands: `?.length` would read a string
	// branch's character count, or 0 for an array-turned-object.
	const thenCount = $derived(commandListOf(command.thenCommands).length);
	const elseCount = $derived(commandListOf(command.elseCommands).length);
</script>

<li class="quickAddCommandListItem conditionalCommand">
	<div class="quickAddCommandLabel">
		<div class="conditionalSummary">{summary}</div>
		<div class="conditionalBranches">
			<span>{t("macro.thenCount", { count: thenCount })}</span>
			<span>{t("macro.elseCount", { count: elseCount })}</span>
		</div>
	</div>
	<div class="quickAddCommandControls">
		<IconButton
			iconId="settings"
			label={t("rowActions.editConditionFor", { name: summary })}
			extraClass="clickable"
			onclick={() => onConfigureCondition(command)}
		/>
		<IconButton
			iconId="corner-down-right"
			label={t("rowActions.editThenBranchFor", { name: summary })}
			extraClass="clickable"
			onclick={() => onEditThenBranch(command)}
		/>
		<IconButton
			iconId="corner-down-left"
			label={t("rowActions.editElseBranchFor", { name: summary })}
			extraClass="clickable"
			onclick={() => onEditElseBranch(command)}
		/>
		<IconButton
			iconId="trash-2"
			label={t("rowActions.delete", { name: command.name })}
			extraClass="clickable"
			onclick={() => onDeleteCommand(command.id)}
		/>
		<DragHandle
			label={t("rowActions.reorder", { name: command.name })}
			{dragDisabled}
			onDragStart={startDrag}
			{onMoveUp}
			{onMoveDown}
		/>
	</div>
</li>

<style>
	.conditionalCommand {
		flex-wrap: wrap;
	}

	.conditionalSummary {
		font-weight: 600;
		margin-bottom: 4px;
	}

	.conditionalBranches {
		display: flex;
		gap: 12px;
		font-size: 0.9em;
		opacity: 0.8;
	}
</style>
