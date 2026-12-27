# Page Dictionary

A Chrome extension for learning English while you browse. Select an English word or sentence on a website to see its Turkish meaning without leaving the page.

- Double-click a word or select some text, and a small **TR** button appears next to it. Copying works as usual.
- Click **TR** to see the translation. For a word or short phrase, the card also translates the sentence it is in.
- **Deftere ekle** saves the word, its meaning and its sentence to your word notebook. Open the notebook from the extension's toolbar icon.

Translation runs on your computer with Chrome's built-in translator, so there is no account, API key or server. Your saved words stay in your browser.

The extension's interface is in Turkish.

For YouTube subtitles, see [Subtitle Dictionary](https://github.com/MirayBozdogan/subtitle-dictionary).

## Install

1. Download this repository and unzip it, or clone it:

   ```bash
   git clone https://github.com/MirayBozdogan/page-dictionary.git
   ```

2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Click **Load unpacked** and choose the `page-dictionary` folder.
4. Reload any pages that were already open.

It needs Chrome 138 or later on a computer. The first translation downloads Chrome's English–Turkish language pack, so it takes a moment.

Chrome warns that the extension can read and change data on all websites, because it has to run on every page to see your selection.

## Limitations

- Double-clicking a link opens it. Drag to select the link's text instead.
- It does not translate on sites without `https`, in Google Docs, or in text boxes.
- Chrome's translator can be wrong, especially with slang and single words.

## Files

| File | What it does |
| --- | --- |
| `manifest.json` | The extension's name and permissions |
| `content.js` | Reads the selection, translates it and saves words |
| `styles.js` | The look of the button and the card |
| `notebook.html`, `notebook.js`, `notebook.css` | The word notebook |

## License

[MIT](LICENSE)
