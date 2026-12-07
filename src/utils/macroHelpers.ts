import { getQuickAddInstance } from "src/quickAddInstance";
import { CommandType } from "src/types/macros/CommandType";
import type { IChoiceCommand } from "src/types/macros/IChoiceCommand";
import type { ICommand } from "src/types/macros/ICommand";
import type { IConditionalCommand } from "src/types/macros/Conditional/IConditionalCommand";
import type { IEditorCommand } from "src/types/macros/EditorCommands/IEditorCommand";
import { getConditionSummary } from "./conditionalHelpers";
import { t } from "../i18n";

export function getCommandDisplayName(cmd: ICommand): string {
	if (cmd.type === CommandType.Choice) {
		try {
			return getQuickAddInstance().getChoiceById((cmd as IChoiceCommand).choiceId)
				.name;
		} catch {
			return "(missing choice)";
		}
	}

	if (cmd.type === CommandType.EditorCommand) {
		// An editor command's stored name is its English type; show that type in
		// the UI language. An unknown type keeps the stored name.
		const type = (cmd as IEditorCommand).editorCommandType;
		const label = t(`editorCommands.${type}`);
		return label === `editorCommands.${type}` ? cmd.name : label;
	}

	if (cmd.type === CommandType.Conditional) {
		const condition = (cmd as IConditionalCommand).condition;
		return `If ${getConditionSummary(condition)}`;
	}

	return cmd.name;
}
