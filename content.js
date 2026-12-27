const MAX_PHRASE_WORDS = 4;
const MAX_TEXT_LENGTH = 1000;
const CONTEXT_LENGTH = 500;
const GAP = 8;
const FOOTNOTE = /\[[^\]]*\]/g;
const sentences = new Intl.Segmenter("en", { granularity: "sentence" });

let selected = null;
let requestId = 0;
let translatorPromise = null;

const host = element("page-dictionary");
const root = host.attachShadow({ mode: "open" });
const openButton = element("button", "open", "TR");
const card = element("div", "card");
const sheet = new CSSStyleSheet();
sheet.replaceSync(STYLES);
root.adoptedStyleSheets = [sheet];
root.append(openButton, card);
openButton.setAttribute("aria-label", "Türkçesini göster");
hide();

function element(tag, className = "", text = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function hide() {
  requestId++;
  openButton.hidden = true;
  card.hidden = true;
}

// --- Seçim ---

async function handleSelection() {
  const id = ++requestId;
  const next = readSelection();
  if (!next || !(await isEnglish(next.context)) || id !== requestId) return;

  selected = next;
  document.documentElement.append(host);
  openButton.hidden = false;
  placeNear(openButton, selected.rect);
}

function readSelection() {
  const selection = getSelection();
  if (selection.isCollapsed || isEditing()) return null;

  const raw = selection.toString();
  const text = cleanText(raw);
  if (!/\p{L}/u.test(text) || text.length > MAX_TEXT_LENGTH) return null;

  const range = selection.getRangeAt(0);
  const rect = [...range.getClientRects()].findLast((item) => item.width > 0);
  if (!rect) return null;

  const isPhrase = text.split(" ").length <= MAX_PHRASE_WORDS;
  return { text, rect, ...(isPhrase ? readSentence(range) : { context: text }) };
}

function isEditing() {
  const active = document.activeElement;
  return active?.matches("input, textarea") || active?.isContentEditable;
}

// Seçilen kelimenin geçtiği cümleyi, içinde durduğu paragraftan bulur.
function readSentence(range) {
  let block = range.commonAncestorContainer;
  while (block.nodeType !== Node.ELEMENT_NODE || getComputedStyle(block).display.startsWith("inline")) {
    block = block.parentNode;
  }
  const beforeRange = document.createRange();
  beforeRange.setStart(block, 0);
  beforeRange.setEnd(range.startContainer, range.startOffset);
  const afterRange = document.createRange();
  afterRange.setStart(range.endContainer, range.endOffset);
  afterRange.setEnd(block, block.childNodes.length);

  // Dipnotlar ve HTML'deki satır sonları cümleyi bölmesin.
  const flat = (part) => part.toString().replace(FOOTNOTE, "").replace(/\s/g, " ");
  const phrase = flat(range);
  const before = flat(beforeRange).slice(-CONTEXT_LENGTH) + phrase.match(/^ */)[0];
  const after = phrase.match(/ *$/)[0] + flat(afterRange).slice(0, CONTEXT_LENGTH);
  const text = phrase.trim();

  const context = before + text + after;
  const { segment, index } = sentences.segment(context).containing(before.length);
  const start = before.length - index;
  const removeQuotes = (part) => part.replace(/["“”]/g, "");
  return {
    context: cleanText(context),
    sentence: cleanText(segment),
    // Seçim tırnağa alınır ki çeviride cümledeki karşılığı bulunabilsin.
    marked: cleanText(
      `${removeQuotes(segment.slice(0, start))}"${text}"${removeQuotes(segment.slice(start + text.length))}`,
    ),
  };
}

function cleanText(text) {
  return text.replace(FOOTNOTE, "").replace(/\s+/g, " ").trim();
}

// Türkçe sayfalarda düğme çıkmaz. Kısa metinde dil kesin değilse sayfanın diline bakılır.
async function isEnglish(text) {
  const { isReliable, languages } = await chrome.i18n.detectLanguage(text);
  if (isReliable) return languages[0]?.language === "en";
  return !document.documentElement.lang.startsWith("tr");
}

function placeNear(node, rect) {
  const { offsetWidth: width, offsetHeight: height } = node;
  const fitsBelow = rect.bottom + GAP + height <= innerHeight;
  const top = fitsBelow || rect.top < height + GAP ? rect.bottom + GAP : rect.top - GAP - height;
  const left = Math.min(Math.max(rect.right - width / 2, GAP), document.documentElement.clientWidth - width - GAP);
  node.style.top = `${top + scrollY}px`;
  node.style.left = `${left + scrollX}px`;
}

// --- Çeviri (Chrome'un cihaz içi çeviricisi) ---

function getTranslator(onProgress) {
  if (!isSecureContext) throw new Error("Bu site güvenli bağlantı (https) kullanmıyor.");
  if (!("Translator" in self)) throw new Error("Güncel bir masaüstü Chrome gerekiyor.");

  translatorPromise ??= Translator.create({
    sourceLanguage: "en",
    targetLanguage: "tr",
    monitor(monitor) {
      monitor.addEventListener("downloadprogress", (event) => onProgress(event.loaded));
    },
  }).catch((error) => {
    translatorPromise = null;
    throw error;
  });
  return translatorPromise;
}

// Tek başına çevrilen kelime yanlış anlam alabiliyor ("left" → "sol"), önce cümledeki anlamı denenir.
async function translatePhrase(translator, { text, marked }) {
  const inSentence = await translator.translate(marked);
  const meaning = inSentence.match(/["“”]([^"“”]+)["“”]/)?.[1] ?? (await translator.translate(text));
  const trimmed = meaning.replace(/[\s.,!?;:]+$/, "");
  return text === text.toLowerCase() ? trimmed.toLocaleLowerCase("tr") : trimmed;
}

// --- Kart ---

async function openCard() {
  const id = ++requestId;
  const { text, sentence, rect } = selected;
  const isPhrase = Boolean(sentence);

  const meaning = element("div", "meaning", "Çevriliyor…");
  const sentenceMeaning = element("div", "sentence");
  const saveButton = element("button", "save", "Deftere ekle");
  const closeButton = element("button", "close", "×");
  closeButton.setAttribute("aria-label", "Kapat");
  closeButton.addEventListener("click", hide);
  saveButton.hidden = true;

  card.className = isPhrase ? "card" : "card text";
  card.replaceChildren(closeButton);
  if (isPhrase) card.append(element("span", "title", text));
  card.append(meaning, sentenceMeaning, saveButton);
  openButton.hidden = true;
  card.hidden = false;
  placeNear(card, rect);

  try {
    const translator = await getTranslator((loaded) => {
      meaning.textContent = `Çeviri paketi indiriliyor… %${Math.round(loaded * 100)}`;
    });
    const result = isPhrase
      ? await translatePhrase(translator, selected)
      : await translator.translate(text);
    const sentenceResult = isPhrase && sentence !== text ? await translator.translate(sentence) : "";
    if (id !== requestId) return;

    meaning.textContent = result;
    sentenceMeaning.textContent = sentenceResult;
    saveButton.hidden = !isPhrase;
    saveButton.addEventListener("click", async () => {
      saveButton.disabled = true;
      try {
        await saveWord({ word: text, meaning: result, sentence });
        saveButton.textContent = "Defterde ✓";
      } catch {
        saveButton.textContent = "Kaydedilemedi, sayfayı yenile";
      }
    });
  } catch (error) {
    if (id !== requestId) return;
    meaning.textContent = `Çevrilemedi: ${error.message}`;
  }
  placeNear(card, rect);
}

async function saveWord(entry) {
  const { words = [] } = await chrome.storage.local.get("words");
  const others = words.filter(
    (item) => item.word !== entry.word || item.sentence !== entry.sentence,
  );
  await chrome.storage.local.set({ words: [entry, ...others] });
}

// --- Olaylar ---

openButton.addEventListener("click", openCard);
// Düğmeye basınca sayfadaki seçim kaybolmasın.
openButton.addEventListener("mousedown", (event) => event.preventDefault());

document.addEventListener("mousedown", (event) => {
  if (event.target !== host) hide();
}, true);

document.addEventListener("mouseup", (event) => {
  // Seçim, mouseup bittikten sonra kesinleşir.
  if (event.target !== host) setTimeout(handleSelection);
}, true);

document.addEventListener("copy", () => {
  openButton.hidden = true;
}, true);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hide();
}, true);
