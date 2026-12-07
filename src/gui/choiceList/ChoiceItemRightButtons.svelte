<script lang="ts">
    import IconButton from "../components/IconButton.svelte";
    import DragHandle from "../components/DragHandle.svelte";
    import { t } from "../../i18n";

    let {
        dragDisabled,
        showDuplicateButton = true,
        commandEnabled = false,
        choiceName = "",
        onDeleteChoice,
        onConfigureChoice,
        onToggleCommand,
        onDuplicateChoice,
        onDragHandleDown,
        onMoveUp,
        onMoveDown,
        onOpenMenu,
    }: {
        dragDisabled: boolean;
        showDuplicateButton?: boolean;
        commandEnabled?: boolean;
        choiceName?: string;
        onDeleteChoice: () => void;
        onConfigureChoice: () => void;
        onToggleCommand: () => void;
        onDuplicateChoice: () => void;
        onDragHandleDown: (event: PointerEvent) => void;
        onMoveUp?: () => void;
        onMoveDown?: () => void;
        onOpenMenu?: (anchor: HTMLElement) => void;
    } = $props();

    // Screen-reader labels. A nameless row drops the name rather than show a dangling separator.
    const actionLabel = (withName: string, withoutName: string) =>
        choiceName ? t(withName, { name: choiceName }) : t(withoutName);
</script>

<div class="rightButtonsContainer">
    <IconButton
        iconId="settings"
        label={actionLabel("rowActions.configure", "rowActions.configureUntitled")}
        extraClass="qa-row-secondary-action"
        onclick={onConfigureChoice}
    />

    {#if showDuplicateButton}
        <IconButton
            iconId="copy"
            label={actionLabel("rowActions.duplicate", "rowActions.duplicateUntitled")}
            extraClass="qa-row-secondary-action"
            onclick={onDuplicateChoice}
        />
    {/if}

    <IconButton
        iconId="trash-2"
        label={actionLabel("rowActions.delete", "rowActions.deleteUntitled")}
        extraClass="qa-row-secondary-action"
        onclick={onDeleteChoice}
    />

    {#if onOpenMenu}
        <IconButton
            iconId="more-vertical"
            ariaHasPopup="menu"
            label={actionLabel("rowActions.moreOptions", "rowActions.moreOptionsUntitled")}
            onclick={(e) => onOpenMenu?.(e.currentTarget as HTMLElement)}
        />
    {/if}

    <!-- The command-palette toggle sits at the edge of the cluster, directly
         left of the drag handle, so its always-visible ON state reads as a
         right-ANCHORED status column instead of floating mid-row while the
         other actions are hover-hidden. It must not move on hover, and the
         handle must stay the row's rightmost element (drag-pill anchoring). -->
    <IconButton
        iconId="zap"
        ariaPressed={commandEnabled}
        label={actionLabel("rowActions.commandPalette", "rowActions.commandPaletteUntitled")}
        extraClass="qa-row-secondary-action"
        onclick={onToggleCommand}
    />

    <DragHandle
        label={actionLabel("rowActions.reorder", "rowActions.reorderUntitled")}
        {dragDisabled}
        onDragStart={onDragHandleDown}
        {onMoveUp}
        {onMoveDown}
    />
</div>

<style>
.rightButtonsContainer {
    display: flex;
    align-items: center;
    /* Icons carry their own 3px padding inside the choice rows (24px hit
       boxes), so a tight gap keeps the cluster compact without touching. */
    gap: 2px;
    flex: 0 0 auto;
}
</style>
