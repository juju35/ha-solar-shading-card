import { pickerDefine } from "./card-picker.js";
import { Card } from "./cards.js";
import { tag, VERSION } from "./core.js";
import { Editor } from "./visual-editors.js";
if (!customElements.get(tag)) {
  pickerDefine(`${tag}-editor`, Editor);
  pickerDefine(tag, Card);
  (window.customCards ??= []).push({
    type: tag,
    name: "Solar Shading",
    description:
      "Estimate direct sun exposure and suggest a shutter position for one facade.",
    preview: true, documentationURL: "https://github.com/juju35/ha-solar-shading-card",
  });
}

console.info(`%c ${tag.toUpperCase()} %c v${VERSION} `, "background:#0284c7;color:white;font-weight:700","color:#0284c7;background:white");
