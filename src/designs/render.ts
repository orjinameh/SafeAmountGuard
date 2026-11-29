import type { ReactElement } from "react";
import { ElementsError, formatDiagnostics, render, validate } from "@hyper-elements/react";

export interface RenderOutput {
  html: string;
  text: string;
  diagnostics: string[];
}

/** validate() is the second gate; render() is the only path to HTML/text. */
export async function renderDesign(element: ReactElement): Promise<RenderOutput> {
  const validation = validate(element);
  const diagnostics = validation.diagnostics.map((item) => formatDiagnostics([item]));
  if (!validation.valid) {
    throw new ElementsError(validation.diagnostics);
  }
  const result = await render(element);
  return {
    html: result.html,
    text: result.text,
    diagnostics: [...diagnostics, ...result.diagnostics.map((item) => formatDiagnostics([item]))],
  };
}
