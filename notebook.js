const list = document.querySelector("#words");
const count = document.querySelector("#count");
const empty = document.querySelector("#empty");

async function render() {
  const { words = [] } = await chrome.storage.local.get("words");
  count.textContent = words.length ? `${words.length} kelime` : "";
  empty.hidden = words.length > 0;
  list.replaceChildren(...words.map(renderWord));
}

function renderWord(entry) {
  const item = document.createElement("li");
  const word = document.createElement("strong");
  const meaning = document.createElement("div");
  const sentence = document.createElement("p");
  const remove = document.createElement("button");

  word.textContent = entry.word;
  meaning.className = "meaning";
  meaning.textContent = entry.meaning;
  sentence.append(...highlight(entry.sentence, entry.word));
  remove.textContent = "×";
  remove.title = "Sil";
  remove.setAttribute("aria-label", `${entry.word} kelimesini sil`);
  remove.addEventListener("click", () => removeWord(entry));

  item.append(word, remove, meaning, sentence);
  return item;
}

function highlight(sentence, word) {
  const pattern = `(?<![\\p{L}\\p{N}])${RegExp.escape(word)}(?![\\p{L}\\p{N}])`;
  const start = sentence.search(new RegExp(pattern, "u"));
  if (start < 0) return [sentence];

  const mark = document.createElement("mark");
  mark.textContent = word;
  return [sentence.slice(0, start), mark, sentence.slice(start + word.length)];
}

async function removeWord(entry) {
  const { words = [] } = await chrome.storage.local.get("words");
  await chrome.storage.local.set({
    words: words.filter(
      (item) => item.word !== entry.word || item.sentence !== entry.sentence,
    ),
  });
  render();
}

render();
