import { pipeline, env } from '@huggingface/transformers';

// Configure environment defaults for Transformers.js v4
env.allowLocalModels = false;

const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      position: fixed;
      bottom: 1.25rem;
      right: 1.25rem;
      z-index: 99999;
      display: block;
      font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .card {
      width: 22rem;
      background-color: #ffffff;
      border-radius: 1rem;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
      border: 1px solid #e5e7eb;
      overflow: hidden;
    }
    .header {
      padding: 1rem;
      background-color: #ffffff;
      border-bottom: 1px solid #f3f4f6;
    }
    .title-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .title {
      font-weight: 700;
      font-size: 1rem;
      color: #111827;
    }
    .status-badge {
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.25rem 0.625rem;
      border-radius: 9999px;
      background-color: #f3f4f6;
      color: #4b5563;
      transition: all 0.2s;
    }
    .pulse {
      animation: pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: .5; }
    }
    .field-group {
      margin-top: 0.75rem;
    }
    .label {
      display: block;
      font-size: 0.75rem;
      font-weight: 600;
      color: #374151;
      margin-bottom: 0.25rem;
      text-transform: uppercase;
      letter-spacing: 0.025em;
    }
    select, input[type="range"] {
      width: 100%;
      box-sizing: border-box;
    }
    select {
      background-color: #f9fafb;
      border: 1px solid #d1d5db;
      color: #111827;
      font-size: 0.875rem;
      border-radius: 0.5rem;
      padding: 0.5rem;
      outline: none;
    }
    select:focus {
      border-color: #2563eb;
      box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.2);
    }
    .speed-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-top: 0.5rem;
    }
    .speed-val {
      font-size: 0.875rem;
      font-weight: 600;
      color: #2563eb;
      min-width: 2.75rem;
      text-align: right;
    }
    .controls {
      background-color: #f9fafb;
      padding: 1rem;
      display: flex;
      gap: 0.75rem;
      align-items: center;
      border-top: 1px solid #f3f4f6;
    }
    .btn-play {
      flex: 1;
      background-color: #2563eb;
      color: #ffffff;
      font-weight: 600;
      font-size: 0.875rem;
      padding: 0.625rem 1rem;
      border-radius: 0.5rem;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: background-color 0.2s;
    }
    .btn-play:hover {
      background-color: #1d4ed8;
    }
    .btn-play:disabled {
      background-color: #93c5fd;
      cursor: not-allowed;
    }
    .btn-stop {
      background-color: #e5e7eb;
      color: #374151;
      font-weight: 600;
      font-size: 0.875rem;
      padding: 0.625rem 1rem;
      border-radius: 0.5rem;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.375rem;
      transition: background-color 0.2s;
    }
    .btn-stop:hover {
      background-color: #d1d5db;
    }
    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid #ffffff;
      border-bottom-color: transparent;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    .hidden { display: none !important; }
  </style>

  <div class="card">
    <div class="header">
      <div class="title-row">
        <span class="title">Article Narrator</span>
        <span id="status" class="status-badge">Idle</span>
      </div>

      <div class="field-group">
        <label class="label" for="model-select">Speech Engine / Voice</label>
        <select id="model-select"></select>
      </div>

      <div class="field-group">
        <label class="label">Playback Speed</label>
        <div class="speed-row">
          <input type="range" id="speed-slider" min="0.75" max="1.75" step="0.25" value="1.0">
          <span id="speed-label" class="speed-val">1.0x</span>
        </div>
      </div>
    </div>

    <div class="controls">
      <button id="play-btn" class="btn-play">
        <svg id="play-icon" width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
        <svg id="pause-icon" width="20" height="20" fill="currentColor" viewBox="0 0 24 24" class="hidden"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
        <span id="play-text">Play</span>
        <div id="spinner" class="spinner hidden"></div>
      </button>

      <button id="stop-btn" class="btn-stop">
        <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg>
        <span>Stop</span>
      </button>
    </div>
  </div>
`;

export class TextToSpeechReader extends HTMLElement {
  constructor() {
    super();

    // Attach Shadow DOM for style encapsulation
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    // Web Audio API & Transformers.js State
    this.audioContext = null;
    this.currentSource = null;
    this.synthesizer = null;
    this.speakerEmbeddings = null;

    // Structured Reading Queue & Highlighting State
    this.readingQueue = [];
    this.currentIndex = 0;
    this.currentHighlightEl = null;

    // Control Flags
    this.isLoading = false;
    this.isPlaying = false;
    this.isPaused = false;

    // Native SpeechSynthesis Fallback State
    this.isNativeEngine = false;
    this.nativeUtterance = null;
    this.systemVoices = [];

    // Local ONNX Models
    this.localModels = {
      'Microsoft SpeechT5 (WebGPU AI)': 'Xenova/speecht5_tts',
      'ESPnet VITS (Clear AI)': 'Xenova/espnet_kan-bayashi_ljspeech_vits',
      'Voicemod Bark (Expressive AI)': 'Xenova/bark-small'
    };
  }

  connectedCallback() {
    this.playBtn = /** @type {HTMLButtonElement} */ (this.shadowRoot.getElementById('play-btn'));
    this.stopBtn = /** @type {HTMLButtonElement} */ (this.shadowRoot.getElementById('stop-btn'));
    this.modelSelect = /** @type {HTMLSelectElement} */ (this.shadowRoot.getElementById('model-select'));
    this.speedSlider = /** @type {HTMLInputElement} */ (this.shadowRoot.getElementById('speed-slider'));
    this.speedLabel = this.shadowRoot.getElementById('speed-label');
    this.statusBadge = this.shadowRoot.getElementById('status');
    this.playIcon = this.shadowRoot.getElementById('play-icon');
    this.pauseIcon = this.shadowRoot.getElementById('pause-icon');
    this.playText = this.shadowRoot.getElementById('play-text');
    this.spinner = this.shadowRoot.getElementById('spinner');

    this.populateVoiceOptions();

    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = () => this.populateVoiceOptions();
    }

    this.playBtn.addEventListener('click', () => this.togglePlayPause());
    this.stopBtn.addEventListener('click', () => this.stopPlayback());
    this.modelSelect.addEventListener('change', () => this.handleModelChange());

    this.speedSlider.addEventListener('input', () => {
      const val = parseFloat(this.speedSlider.value).toFixed(2);
      this.speedLabel.textContent = `${val}x`;
      if (this.currentSource && !this.isNativeEngine) {
        this.currentSource.playbackRate.value = parseFloat(val);
      }
    });
  }

  disconnectedCallback() {
    this.stopPlayback();
    this.disposeSynthesizer();
  }

  async disposeSynthesizer() {
    if (this.synthesizer) {
      if (typeof this.synthesizer.dispose === 'function') {
        try {
          await this.synthesizer.dispose();
        } catch (e) {
          console.debug('Model disposal error ignored:', e);
        }
      }
      this.synthesizer = null;
      this.speakerEmbeddings = null;
    }
  }

  populateVoiceOptions() {
    const rawVoices = (typeof window !== 'undefined' && window.speechSynthesis) ? window.speechSynthesis.getVoices() : [];

    this.systemVoices = rawVoices.sort((a, b) => {
      const aG = a.name.toLowerCase().includes('google');
      const bG = b.name.toLowerCase().includes('google');
      if (aG && !bG) return -1;
      if (!aG && bG) return 1;
      return a.name.localeCompare(b.name);
    });

    let optionsHtml = `<optgroup label="Neural AI Models (Transformers.js v4)">`;
    Object.entries(this.localModels).forEach(([name, value]) => {
      optionsHtml += `<option value="${value}">${name}</option>`;
    });
    optionsHtml += `</optgroup>`;

    if (this.systemVoices.length > 0) {
      optionsHtml += `<optgroup label="System Voices (Instant Fallback)">`;
      this.systemVoices.forEach((voice, index) => {
        const isG = voice.name.includes('Google') ? ' (Google AI)' : '';
        optionsHtml += `<option value="native-${index}">${voice.name}${isG} [${voice.lang}]</option>`;
      });
      optionsHtml += `</optgroup>`;
    } else {
      optionsHtml += `<optgroup label="System Voices (Instant Fallback)">
        <option value="native-default">System Default Voice</option>
      </optgroup>`;
    }

    this.modelSelect.innerHTML = optionsHtml;
  }

  updateStatus(text, isLoading = false) {
    this.statusBadge.textContent = text;
    if (isLoading) {
      this.statusBadge.classList.add('pulse');
    } else {
      this.statusBadge.classList.remove('pulse');
    }
  }

  buildReadingQueue() {
    const customSelector = this.getAttribute('content-selector');
    const target = (customSelector && document.querySelector(customSelector)) ||
                   document.querySelector('article') ||
                   document.querySelector('main') ||
                   document.body;

    const readableNodes = Array.from(target.querySelectorAll('h1, h2, h3, p, blockquote'));
    this.readingQueue = readableNodes.map(node => {
      const cleanText = node.textContent.trim().replace(/\s+/g, ' ');
      return { element: node, text: cleanText };
    }).filter(item => item.text.length > 0);
  }

  highlightElement(element) {
    this.clearHighlight();
    if (element) {
      element.classList.add('tts-active-highlight');
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      this.currentHighlightEl = element;
    }
  }

  clearHighlight() {
    if (this.currentHighlightEl) {
      this.currentHighlightEl.classList.remove('tts-active-highlight');
      this.currentHighlightEl = null;
    }
    document.querySelectorAll('.tts-active-highlight').forEach(el => {
      el.classList.remove('tts-active-highlight');
    });
  }

  async togglePlayPause() {
    if (this.isLoading) return;

    if (this.isPlaying) {
      this.pausePlayback();
    } else {
      if (this.isPaused) {
        this.resumePlayback();
      } else {
        await this.startPlayback();
      }
    }
  }

  async createSynthesizerPipeline(modelName) {
    const progressCallback = (data) => {
      if (data.status === 'progress') {
        const percentage = (data.progress).toFixed(0);
        this.updateStatus(`Downloading... ${percentage}%`, true);
      }
    };

    // Transformers.js v4 Hardware Acceleration Pipeline Loading
    try {
      // 1. Attempt WebGPU hardware acceleration
      return await pipeline('text-to-speech', modelName, {
        device: 'webgpu',
        dtype: 'fp16',
        progress_callback: progressCallback
      });
    } catch (gpuError) {
      console.warn('WebGPU acceleration unavailable, falling back to WASM CPU:', gpuError);
      // 2. Fall back to 8-bit quantized WebAssembly CPU
      return await pipeline('text-to-speech', modelName, {
        device: 'wasm',
        dtype: 'q8',
        progress_callback: progressCallback
      });
    }
  }

  async startPlayback() {
    this.buildReadingQueue();
    if (this.readingQueue.length === 0) {
      this.updateStatus('No text found');
      return;
    }

    this.currentIndex = 0;
    const selection = this.modelSelect.value;

    if (selection.startsWith('native-') || selection === 'native-default') {
      this.isNativeEngine = true;
      this.processNativeQueue();
      return;
    }

    this.isNativeEngine = false;
    this.isLoading = true;
    this.setLoadingState(true);

    try {
      this.updateStatus('Loading AI...', true);

      if (!this.synthesizer || this.synthesizer.model?.config?.['model_name'] !== selection) {
        await this.disposeSynthesizer();
        this.synthesizer = await this.createSynthesizerPipeline(selection);

        if (selection === 'Xenova/speecht5_tts') {
          this.updateStatus('Loading voice...', true);
          const embUrl = 'https://huggingface.co/datasets/Xenova/transformers.js-docs/resolve/main/speaker_embeddings.bin';
          const res = await fetch(embUrl);
          const buf = await res.arrayBuffer();
          this.speakerEmbeddings = new Float32Array(buf);
        } else {
          this.speakerEmbeddings = null;
        }
      }

      const AudioCtx = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
      if (!this.audioContext) {
        this.audioContext = new AudioCtx({ sampleRate: 16000 });
      }

      this.isLoading = false;
      this.setLoadingState(false);
      this.processNeuralQueue();

    } catch (error) {
      console.warn('Transformers.js neural pipeline error. Switching to Native fallback...', error);
      this.isNativeEngine = true;
      this.isLoading = false;
      this.setLoadingState(false);
      this.processNativeQueue();
    }
  }

  async processNeuralQueue() {
    if (!this.isPlaying && this.currentIndex === 0) {
      this.isPlaying = true;
      this.isPaused = false;
      this.setPlayState(true);
    }

    if (this.currentIndex >= this.readingQueue.length || !this.isPlaying) {
      this.stopPlayback();
      return;
    }

    const currentItem = this.readingQueue[this.currentIndex];
    this.highlightElement(currentItem.element);
    this.updateStatus(`Reading (${this.currentIndex + 1}/${this.readingQueue.length})`);

    try {
      const options = this.speakerEmbeddings ? { speaker_embeddings: this.speakerEmbeddings } : {};
      /** @type {any} */
      const output = await this.synthesizer(currentItem.text, options);

      if (!this.isPlaying) return;

      if (output && output.audio) {
        const sampleRate = output.sampling_rate || 16000;
        const audioBuffer = this.audioContext.createBuffer(1, output.audio.length, sampleRate);
        audioBuffer.getChannelData(0).set(output.audio);

        this.currentSource = this.audioContext.createBufferSource();
        this.currentSource.buffer = audioBuffer;
        this.currentSource.playbackRate.value = parseFloat(this.speedSlider.value);
        this.currentSource.connect(this.audioContext.destination);

        this.currentSource.onended = () => {
          if (this.isPlaying && !this.isPaused) {
            this.currentIndex++;
            this.processNeuralQueue();
          }
        };

        this.currentSource.start(0);
      } else {
        this.currentIndex++;
        this.processNeuralQueue();
      }

    } catch (err) {
      console.error(`Neural synthesis error at paragraph ${this.currentIndex}:`, err);
      this.currentIndex++;
      this.processNeuralQueue();
    }
  }

  processNativeQueue() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    if (this.currentIndex >= this.readingQueue.length) {
      this.stopPlayback();
      return;
    }

    const currentItem = this.readingQueue[this.currentIndex];
    this.highlightElement(currentItem.element);
    this.updateStatus(`Reading (${this.currentIndex + 1}/${this.readingQueue.length})`);

    window.speechSynthesis.cancel();
    this.nativeUtterance = new SpeechSynthesisUtterance(currentItem.text);
    this.nativeUtterance.rate = parseFloat(this.speedSlider.value);

    const selection = this.modelSelect.value;
    if (selection !== 'native-default') {
      const idx = parseInt(selection.replace('native-', ''), 10);
      if (this.systemVoices[idx]) {
        this.nativeUtterance.voice = this.systemVoices[idx];
      }
    }

    this.isPlaying = true;
    this.isPaused = false;
    this.setPlayState(true);

    this.nativeUtterance.onend = () => {
      if (this.isPlaying && !this.isPaused) {
        this.currentIndex++;
        this.processNativeQueue();
      }
    };

    this.nativeUtterance.onerror = () => {
      this.currentIndex++;
      this.processNativeQueue();
    };

    window.speechSynthesis.speak(this.nativeUtterance);
  }

  resumePlayback() {
    if (this.isPaused) {
      this.isPlaying = true;
      this.isPaused = false;
      this.setPlayState(true);

      if (this.isNativeEngine) {
        window.speechSynthesis.resume();
        this.updateStatus(`Reading (${this.currentIndex + 1}/${this.readingQueue.length})`);
      } else {
        this.processNeuralQueue();
      }
    }
  }

  pausePlayback() {
    if (this.isPlaying) {
      this.isPlaying = false;
      this.isPaused = true;
      this.setPlayState(false);
      this.updateStatus('Paused');

      if (this.isNativeEngine) {
        if (window.speechSynthesis) window.speechSynthesis.pause();
      } else {
        if (this.currentSource) {
          try { this.currentSource.stop(); } catch (e) { console.debug('Audio stop ignored:', e); }
        }
      }
    }
  }

  stopPlayback() {
    if (this.isNativeEngine) {
      if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
      this.nativeUtterance = null;
    } else {
      if (this.currentSource) {
        try { this.currentSource.stop(); } catch (e) { console.debug('Audio stop ignored:', e); }
      }
      this.currentSource = null;
    }

    this.clearHighlight();
    this.isPlaying = false;
    this.isPaused = false;
    this.currentIndex = 0;
    this.updateStatus('Idle');
    this.setPlayState(false);
  }

  async handleModelChange() {
    this.stopPlayback();
    await this.disposeSynthesizer();
  }

  setLoadingState(isLoading) {
    this.playBtn.disabled = isLoading;
    this.spinner.classList.toggle('hidden', !isLoading);
    this.playIcon.classList.toggle('hidden', isLoading || this.isPlaying);
    this.playText.classList.toggle('hidden', isLoading);
  }

  setPlayState(isPlaying) {
    this.playIcon.classList.toggle('hidden', isPlaying);
    this.pauseIcon.classList.toggle('hidden', !isPlaying);
    this.playText.textContent = isPlaying ? 'Pause' : 'Play';
  }
}

if (typeof window !== 'undefined' && 'customElements' in window) {
  if (!customElements.get('text-to-speech-reader')) {
    customElements.define('text-to-speech-reader', TextToSpeechReader);
  }
}