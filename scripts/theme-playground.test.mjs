import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { calculateContrastRatio, createPlaygroundCss, createThemeConfig, getContrastIssues, validatePlaygroundTheme } from "../apps/theme-playground/theme-playground.mjs";
import { copyThemePlayground } from "./copy-theme-playground.mjs";

const rootDir = fileURLToPath(new URL("../", import.meta.url));
const contract = JSON.parse(await readFile(join(rootDir,"packages/tokens/src/theme-contract.json"),"utf8"));
const values = {
  "color.surface.canvas":"#ffffff","color.surface.raised":"#ffffff","color.surface.subtle":"#f5f5f5",
  "color.text.primary":"#171717","color.text.secondary":"#525252","color.text.inverse":"#ffffff","color.text.link":"#1d4ed8",
  "color.border.default":"#737373","color.border.strong":"#404040","color.focus.ring":"#1d4ed8",
  "color.action.primary":"#404040","color.action.primary-foreground":"#ffffff","color.action.primary-hover":"#262626",
  "color.feedback.success":"#15803d","color.feedback.warning":"#a16207","color.feedback.danger":"#b91c1c","color.feedback.info":"#1d4ed8",
  "font-family.ui":"system-ui, sans-serif","font-family.arabic":"system-ui, sans-serif","font-family.latin":"system-ui, sans-serif",
  "radius.control":"4px","radius.card":"8px","radius.pill":"9999px"
};
const valid = () => createThemeConfig("example-institution","Example Institution",Object.fromEntries(contract.slots.map((slot)=>[slot.name,values[slot.name]])));

test("playground validates the complete provisional contract and WCAG contrast pairs",()=>{
  assert.deepEqual(validatePlaygroundTheme(valid(),contract),{valid:true,errors:[]});
  assert.ok(Math.abs(calculateContrastRatio("#000000","#ffffff")-21)<.001);
});
test("light and dark demonstration presets satisfy the contract contrast pairs",()=>{
  const dark={...values,"color.surface.canvas":"#171717","color.surface.raised":"#262626","color.surface.subtle":"#333333","color.text.primary":"#ffffff","color.text.secondary":"#e5e5e5","color.text.link":"#93c5fd","color.border.default":"#a3a3a3","color.border.strong":"#d4d4d4","color.focus.ring":"#93c5fd","color.action.primary":"#6b6b6b","color.action.primary-hover":"#646464","color.feedback.success":"#86efac","color.feedback.warning":"#fde047","color.feedback.danger":"#fca5a5","color.feedback.info":"#93c5fd"};
  assert.deepEqual(getContrastIssues(values),[]);
  assert.deepEqual(getContrastIssues(dark),[]);
});
test("playground rejects missing, unknown, malformed and protected values",()=>{
  const missing=valid(); delete missing.theme["color.text.primary"]; assert.equal(validatePlaygroundTheme(missing,contract).valid,false);
  const unknown=valid(); unknown.theme["--ynds-spacing-4"]="1rem"; assert.equal(validatePlaygroundTheme(unknown,contract).valid,false);
  const malformed=valid(); malformed.theme["color.surface.canvas"]="url(javascript:alert(1))"; assert.equal(validatePlaygroundTheme(malformed,contract).valid,false);
  const unsafeId=valid(); unsafeId.id="../root"; assert.equal(validatePlaygroundTheme(unsafeId,contract).valid,false);
});
test("CSS export stays scoped to the institution and never writes protected Core properties",()=>{
  const css=createPlaygroundCss(valid(),contract);
  assert.ok(css.startsWith('.ynds-theme[data-ynds-institution="example-institution"] {'));
  assert.ok(css.includes("--ynds-theme-color-action-primary: #404040;"));
  assert.doesNotMatch(css,/:root|--ynds-control-|--ynds-spacing-/u);
});
test("Pages copy publishes the editor and the canonical contract without mutating source",async()=>{
  const temp=await mkdtemp(join(tmpdir(),"ynds-theme-playground-"));
  try {
    const result=await copyThemePlayground({rootDir,outDir:join(temp,"site")});
    assert.equal(result.slotCount,contract.slots.length);
    await stat(join(result.outputDir,"index.html")); await stat(join(result.outputDir,"app.mjs"));
    await stat(join(result.outputDir,"theme-playground.mjs")); await stat(join(result.outputDir,"theme-contract.json"));
    const copied=JSON.parse(await readFile(join(result.outputDir,"theme-contract.json"),"utf8"));
    assert.equal(copied.contractVersion,contract.contractVersion);
  } finally { await rm(temp,{recursive:true,force:true}); }
});
