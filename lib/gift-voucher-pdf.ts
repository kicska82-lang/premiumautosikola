import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
// Keep this import static so the serverless bundler includes Next's bundled font parser.
// @ts-expect-error Next ships the internal fontkit bundle without a public type declaration.
import fontkitModule from "next/dist/compiled/@next/font/dist/fontkit/index.js";

export type GiftVoucherPdfInput = {
  recipientName: string;
  amountHuf: number;
  voucherCode: string;
  giftMessage?: string | null;
  expired?: boolean;
};

const cardWidth = 1800;
const cardHeight = 1273;
const pdfPageWidth = 841.89;
const pdfPageHeight = 595.276;
type VoucherFont = {
  unitsPerEm: number;
  glyphForCodePoint: (codePoint: number) => { id: number };
  layout: (text: string) => {
    glyphs: Array<{ path: { toSVG: () => string } }>;
    positions: Array<{ xAdvance: number; xOffset: number; yOffset: number }>;
  };
};

type VoucherFontSet = { latin: VoucherFont; latinExt: VoucherFont };
type VoucherFontBuffers = { latin: Buffer; latinExt: Buffer };

function resolveFontkit(moduleValue: unknown): (font: Buffer) => VoucherFont {
  let candidate = moduleValue;
  for (let depth = 0; depth < 3; depth += 1) {
    if (typeof candidate === "function") return candidate as (font: Buffer) => VoucherFont;
    if (candidate && typeof candidate === "object" && "default" in candidate) {
      candidate = (candidate as { default: unknown }).default;
      continue;
    }
    break;
  }
  throw new Error("A PDF betűkészlet-olvasó nem érhető el.");
}

const fontkit = resolveFontkit(fontkitModule);

function drawText(options: {
  x: number;
  y: number;
  text: string;
  size: number;
  color: string;
  weight?: number;
  face?: "display";
  maxWidth?: number;
  letterSpacing?: number;
  anchor?: "start" | "middle" | "end";
}, fonts: VoucherFontSet) {
  const { x, y, text, size, color, maxWidth, letterSpacing = 0, anchor = "start" } = options;
  const unitsToPixels = size / fonts.latin.unitsPerEm;
  const runs: Array<{ font: VoucherFont; text: string }> = [];
  for (const character of text.normalize("NFC")) {
    const codePoint = character.codePointAt(0) ?? 0;
    const primaryFont = fonts.latin.glyphForCodePoint(codePoint).id === 0 ? fonts.latinExt : fonts.latin;
    const lastRun = runs[runs.length - 1];
    if (lastRun?.font === primaryFont) lastRun.text += character;
    else runs.push({ font: primaryFont, text: character });
  }

  const glyphs: Array<{ path: string; x: number; y: number }> = [];
  let cursor = 0;
  for (const run of runs) {
    const layout = run.font.layout(run.text);
    layout.glyphs.forEach((glyph, index) => {
      const position = layout.positions[index];
      glyphs.push({
        path: glyph.path.toSVG(),
        x: cursor + position.xOffset * unitsToPixels,
        y: -position.yOffset * unitsToPixels,
      });
      cursor += position.xAdvance * unitsToPixels;
    });
  }

  const naturalWidth = cursor + Math.max(0, glyphs.length - 1) * letterSpacing;
  const horizontalScale = maxWidth && naturalWidth > maxWidth ? maxWidth / naturalWidth : 1;
  const renderedWidth = naturalWidth * horizontalScale;
  const startX = anchor === "middle" ? x - renderedWidth / 2 : anchor === "end" ? x - renderedWidth : x;
  let letterSpacingOffset = 0;
  const glyphPaths = glyphs.map((glyph) => {
    const glyphX = glyph.x + letterSpacingOffset;
    letterSpacingOffset += letterSpacing;
    return '<path d="' + glyph.path + '" transform="translate(' + glyphX + ' ' + glyph.y + ') scale(' + unitsToPixels + ' ' + -unitsToPixels + ')"/>';
  }).join("");
  return '<g fill="' + color + '" transform="translate(' + startX + ' ' + y + ') scale(' + horizontalScale + ' 1)">' + glyphPaths + '</g>';
}

function makeVoucherOverlay(input: GiftVoucherPdfInput, logo: Buffer, regularFonts: VoucherFontBuffers, boldFonts: VoucherFontBuffers, displayFonts: VoucherFontBuffers) {
  const gold = "#e9bd50";
  const white = "#fff8e9";
  const panelX = 59.85;
  const panelY = 62.63;
  const panelWidth = 893.7;
  const panelHeight = 696.6;
  const contentX = panelX + panelWidth * 0.055;
  const contentWidth = panelWidth * 0.889;
  const regularTypeface = { latin: fontkit(regularFonts.latin), latinExt: fontkit(regularFonts.latinExt) };
  const boldTypeface = { latin: fontkit(boldFonts.latin), latinExt: fontkit(boldFonts.latinExt) };
  const displayTypeface = { latin: fontkit(displayFonts.latin), latinExt: fontkit(displayFonts.latinExt) };
  const drawVoucherText = (options: Parameters<typeof drawText>[0]) => drawText(
    options,
    options.face === "display" ? displayTypeface : options.weight === 700 ? boldTypeface : regularTypeface,
  );
  const amount = new Intl.NumberFormat("hu-HU").format(input.amountHuf);
  const message = input.giftMessage?.trim() || "Sok sikert kívánunk a jogosítvány megszerzéséhez!";
  const logoData = logo.toString("base64");
  const panelLogoX = contentX;
  const panelLogoY = panelY + panelHeight * 0.0245;
  const panelLogoWidth = panelWidth * 0.347;
  const panelLogoHeight = panelHeight * 0.135;
  const panelRuleY = panelY + panelHeight * 0.196;
  const titleBaseline = panelY + panelHeight * 0.249 + 44;
  const subtitleBaseline = panelY + panelHeight * 0.348 + 18;
  const amountLabelBaseline = panelY + panelHeight * 0.478 + 13;
  const amountBaseline = panelY + panelHeight * 0.538 + 49;
  const amountRuleY = panelY + panelHeight * 0.665;
  const recipientLabelBaseline = panelY + panelHeight * 0.707 + 13;
  const recipientBaseline = panelY + panelHeight * 0.771 + 29;
  const messageBaseline = panelY + panelHeight * 0.833 + 15;
  const codeLabelBaseline = panelY + panelHeight * 0.899 + 12;
  const codeBaseline = panelY + panelHeight * 0.942 + 15;
  const footerTop = cardHeight * (1 - 0.079);
  const footerBaselineStart = footerTop + 26;
  const parts = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + cardWidth + '" height="' + cardHeight + '" viewBox="0 0 ' + cardWidth + ' ' + cardHeight + '">',
    '<rect x="21.4" y="21.4" width="1757.2" height="1230.2" rx="19" fill="none" stroke="#e9bd50" stroke-opacity=".84" stroke-width="2"/>',
    '<rect x="32" y="32" width="1736" height="1208" rx="15" fill="none" stroke="#e9bd50" stroke-opacity=".3" stroke-width="1"/>',
    '<image href="data:image/png;base64,' + logoData + '" x="' + (cardWidth * 0.2067) + '" y="' + (cardHeight * 0.6072) + '" width="' + (cardWidth * 0.0701) + '" height="' + (cardHeight * 0.0269) + '" preserveAspectRatio="xMidYMid meet"/>',
    '<image href="data:image/png;base64,' + logoData + '" x="' + (cardWidth * 0.7459) + '" y="' + (cardHeight * 0.6188) + '" width="' + (cardWidth * 0.0713) + '" height="' + (cardHeight * 0.0269) + '" preserveAspectRatio="xMidYMid meet"/>',
    '<rect x="' + panelX + '" y="' + panelY + '" width="' + panelWidth + '" height="' + panelHeight + '" rx="32" fill="#07142b" fill-opacity=".68" stroke="#e9bd50" stroke-width="2"/>',
    '<image href="data:image/png;base64,' + logoData + '" x="' + panelLogoX + '" y="' + panelLogoY + '" width="' + panelLogoWidth + '" height="' + panelLogoHeight + '" preserveAspectRatio="xMinYMid meet"/>',
    '<line x1="' + contentX + '" y1="' + panelRuleY + '" x2="' + (contentX + contentWidth) + '" y2="' + panelRuleY + '" stroke="' + gold + '" stroke-width="2" stroke-opacity=".9"/>',
    drawVoucherText({ x: contentX, y: titleBaseline, text: "AJÁNDÉKUTALVÁNY", size: 53.5, color: gold, weight: 700, face: "display", maxWidth: contentWidth }),
    drawVoucherText({ x: contentX, y: subtitleBaseline, text: "Elméleti vagy gyakorlati képzés díjához", size: 21.8, color: white, maxWidth: contentWidth }),
    drawVoucherText({ x: contentX, y: amountLabelBaseline, text: "UTALVÁNY ÉRTÉKE", size: 15.5, color: gold, weight: 700, maxWidth: contentWidth, letterSpacing: 1.2 }),
    drawVoucherText({ x: contentX, y: amountBaseline, text: amount + " Ft", size: 59, color: white, weight: 700, maxWidth: contentWidth }),
    '<line x1="' + contentX + '" y1="' + amountRuleY + '" x2="' + (contentX + contentWidth) + '" y2="' + amountRuleY + '" stroke="' + gold + '" stroke-width="1.5" stroke-opacity=".65"/>',
    drawVoucherText({ x: contentX, y: recipientLabelBaseline, text: "AJÁNDÉKOZOTT", size: 15, color: gold, weight: 700, maxWidth: contentWidth, letterSpacing: 1.2 }),
    drawVoucherText({ x: contentX, y: recipientBaseline, text: input.recipientName, size: 32, color: white, weight: 700, maxWidth: contentWidth }),
    drawVoucherText({ x: contentX, y: messageBaseline, text: message, size: 17, color: "#e8e7e1", maxWidth: contentWidth }),
    drawVoucherText({ x: contentX, y: codeLabelBaseline, text: "EGYEDI UTALVÁNYKÓD", size: 14.5, color: gold, weight: 700, maxWidth: contentWidth, letterSpacing: 1.2 }),
    drawVoucherText({ x: contentX, y: codeBaseline, text: input.voucherCode, size: 17, color: white, weight: 700, maxWidth: contentWidth, letterSpacing: 1 }),
    input.expired ? '<rect x="' + (panelX + panelWidth * 0.69) + '" y="' + (panelY + 27) + '" width="230" height="34" rx="17" fill="#711823" fill-opacity=".78" stroke="#ff7373" stroke-opacity=".7"/>' + drawVoucherText({ x: panelX + panelWidth * 0.69 + 115, y: panelY + 50, text: "LEJÁRT UTALVÁNY", size: 13, color: "#ffe4e4", weight: 700, anchor: "middle", letterSpacing: 1 }) : "",
    '<rect x="0" y="' + footerTop + '" width="' + cardWidth + '" height="' + (cardHeight - footerTop) + '" fill="#07142b" fill-opacity=".94"/>',
    '<line x1="0" y1="' + footerTop + '" x2="' + cardWidth + '" y2="' + footerTop + '" stroke="' + gold + '" stroke-width="2"/>',
    drawVoucherText({ x: cardWidth / 2, y: footerBaselineStart, text: "Felhasználható elméleti vagy gyakorlati járművezetői képzés díjára; beiratkozás és külön képzési szerződés szükséges.", size: 13.5, color: white, maxWidth: 1650, anchor: "middle" }),
    drawVoucherText({ x: cardWidth / 2, y: footerBaselineStart + 19, text: "Névre szóló; nem átruházható, nem visszaváltható, készpénzre nem váltható. A számla dátumától 1 évig érvényes.", size: 13.5, color: white, maxWidth: 1650, anchor: "middle" }),
    drawVoucherText({ x: cardWidth / 2, y: footerBaselineStart + 38, text: "Az utalványkód a számla rögzítését követően aktiválódik. Prémium Autósiskola · Nyíregyháza · info@premiumautosiskola.hu · +36 30 235 2597", size: 13.5, color: white, maxWidth: 1740, anchor: "middle" }),
    '</svg>',
  ];
  return Buffer.from(parts.join(""));
}

function createImagePdf(jpeg: Buffer) {
  const content = Buffer.from(
    "q\n" + pdfPageWidth + " 0 0 " + pdfPageHeight + " 0 0 cm\n/Im0 Do\nQ\n",
    "ascii",
  );
  const chunks: Buffer[] = [Buffer.from("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n", "latin1")];
  let byteOffset = chunks[0].length;
  const offsets = new Array<number>(6).fill(0);
  const append = (chunk: Buffer) => {
    chunks.push(chunk);
    byteOffset += chunk.length;
  };
  const object = (number: number, body: Buffer | string) => {
    offsets[number] = byteOffset;
    append(Buffer.from(number + " 0 obj\n", "ascii"));
    append(typeof body === "string" ? Buffer.from(body, "ascii") : body);
    append(Buffer.from("\nendobj\n", "ascii"));
  };

  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pdfPageWidth + " " + pdfPageHeight + "] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
  offsets[4] = byteOffset;
  append(Buffer.from("4 0 obj\n<< /Type /XObject /Subtype /Image /Width " + cardWidth + " /Height " + cardHeight + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpeg.length + " >>\nstream\n", "ascii"));
  append(jpeg);
  append(Buffer.from("\nendstream\nendobj\n", "ascii"));
  object(5, Buffer.concat([
    Buffer.from("<< /Length " + content.length + " >>\nstream\n", "ascii"),
    content,
    Buffer.from("endstream", "ascii"),
  ]));

  const xrefOffset = byteOffset;
  const xref = ["xref\n0 6\n", "0000000000 65535 f \n"];
  for (let index = 1; index <= 5; index += 1) {
    xref.push(String(offsets[index]).padStart(10, "0") + " 00000 n \n");
  }
  xref.push("trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF\n");
  append(Buffer.from(xref.join(""), "ascii"));
  return Buffer.concat(chunks);
}

async function loadAsset(url: URL) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error("Ajándékutalvány-grafika nem érhető el.");
  return Buffer.from(await response.arrayBuffer());
}

export async function generateGiftVoucherPdf(input: GiftVoucherPdfInput, baseUrl: string) {
  const fontDirectory = path.join(process.cwd(), "assets", "gift-voucher-fonts");
  const [background, logo, regularFont, boldFont, displayBoldFont] = await Promise.all([
    loadAsset(new URL("/images/ajandekutalvany-nyiregyhaza-a4-hatter.png", baseUrl)),
    loadAsset(new URL("/print/brand/premiumautosiskola-logo-gold-gradient-transparent-master-preview.png", baseUrl)),
    readFile(path.join(fontDirectory, "Verdana.ttf")),
    readFile(path.join(fontDirectory, "Verdana-Bold.ttf")),
    readFile(path.join(fontDirectory, "Georgia-Bold.ttf")),
  ]);

  const overlay = makeVoucherOverlay(input, logo,
    { latin: regularFont, latinExt: regularFont },
    { latin: boldFont, latinExt: boldFont },
    { latin: displayBoldFont, latinExt: displayBoldFont },
  );
  const resizedBackground = await sharp(background)
    .resize({ width: cardWidth, height: cardHeight, fit: "fill" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  const renderedCard = await sharp(resizedBackground)
    .composite([{ input: overlay }])
    .jpeg({ quality: 87, mozjpeg: true })
    .toBuffer();

  return createImagePdf(renderedCard);
}

export function sanitizePdfFilename(value: string) {
  return value.normalize("NFKD").replace(/[^\p{L}\p{N}._-]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 100) || "ajandekutalvany";
}

