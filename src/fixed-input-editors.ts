import { createFixedInputOwnerEditors } from "@kubohiroya/turbowarp-extension-data-editor";
import schemas from "../schemas/block-editor-fixed-inputs.schema.json" with { type: "json" };

const editors = createFixedInputOwnerEditors({
  extensionId: "kubohiroyaruntimeexpression",
  repository: "turbowarp-runtime-expression",
  schemas,
});

export const fixedInputEditorOptions = editors.options;
export const registerFixedInputEditors = editors.register;
