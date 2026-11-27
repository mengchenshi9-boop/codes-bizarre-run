// The design stage's recipe is retired. This build's whole system lives in
// app/globals.css — the palette, type steps and spacing are the same tokens the
// recipe carried. It must stay empty: PageRenderer links this stylesheet AFTER
// Next injects globals.css, so any rule here wins every specificity tie, and
// its .masthead-photo clip-path/aspect-ratio were cutting the hero caption
// (2026-11-27). Keep this file empty unless you mean to reintroduce that
// cascade on purpose.
export const recipeStyles: string = "";
