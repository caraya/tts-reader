# text-to-speech-reader

An encapsulated, zero-config Web Component (`<text-to-speech-reader>`) that reads webpage text aloud with real-time paragraph highlighting, fast time-to-first-audio (TTFA), and dual speech engines powered by Transformers.js v4 (WebGPU / WebAssembly ONNX) and native browser SpeechSynthesis fallbacks.

## Features

* ⚡ Transformers.js v4 Acceleration: Native WebGPU hardware acceleration (device: 'webgpu') with automatic quantized WebAssembly fallback (device: 'wasm', dtype: 'q8').
* 🧠 Local Neural AI Voices: Neural speech models running entirely client-side in browser memory (SpeechT5, ESPnet VITS, Bark).
* 🚀 Fast Time-To-First-Audio (TTFA): Reads and streams paragraph-by-paragraph sequentially rather than waiting for full-page synthesis.
* 🎯 Real-Time DOM Paragraph Highlighting: Highlights the active element on the host DOM and smoothly scrolls it into view.
* 🧹 VRAM & Buffer Management: Automatic pipeline memory disposal (.dispose()) when switching models or unmounting elements.
* 🛡️ Instant Fallback Engine: Automatic fallbacks to system SpeechSynthesis voices if WebAssembly or network downloads fail.
* 🎨 Encapsulated Shadow DOM: Isolated UI styles prevent CSS leakage into host applications.

## Installation

```bash
npm install text-to-speech-reader @huggingface/transformers
```

## Quick Start

1. Import in JavaScript / TypeScript

```javascript
import 'text-to-speech-reader';
```

2. Add Element to HTML

```html
<text-to-speech-reader></text-to-speech-reader>
```

3. Add Highlighting Styles (Host DOM)

Define `.tts-active-highlight` in your host application stylesheet to customize how active paragraphs look during reading:

```css
.tts-active-highlight {
  background-color: #fef08a !important; /* Yellow highlight */
  color: #713f12 !important;
  transition: background-color 0.3s ease;
  border-radius: 0.375rem;
}
```

## Configuration & Attributes

| Attribute | Type | Default | Description |
| --- | --- | --- | --- |
| `content-selector` | `string` | `undefined` | Custom CSS selector for target reading container (e.g., #article-body, .blog-post). If omitted, defaults sequentially to `<article>`, `<main>`, or `<body>`. |

## Example with Custom Content Selector

```html
<text-to-speech-reader content-selector="#my-main-article"></text-to-speech-reader>
```

### License

MIT
