/* eslint-disable @typescript-eslint/no-explicit-any */
export declare class TextToSpeechReader extends HTMLElement {
  audioContext: AudioContext | null;
  currentSource: AudioBufferSourceNode | null;
  synthesizer: any;
  speakerEmbeddings: Float32Array | null;
  readingQueue: Array<{ element: HTMLElement; text: string }>;
  currentIndex: number;
  currentHighlightEl: HTMLElement | null;
  isLoading: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  isNativeEngine: boolean;
  nativeUtterance: SpeechSynthesisUtterance | null;
  systemVoices: SpeechSynthesisVoice[];
  localModels: Record<string, string>;

  connectedCallback(): void;
  disconnectedCallback(): void;
  disposeSynthesizer(): Promise<void>;
  populateVoiceOptions(): void;
  updateStatus(text: string, isLoading?: boolean): void;
  buildReadingQueue(): void;
  highlightElement(element: HTMLElement | null): void;
  clearHighlight(): void;
  togglePlayPause(): Promise<void>;
  createSynthesizerPipeline(modelName: string): Promise<any>;
  startPlayback(): Promise<void>;
  processNeuralQueue(): Promise<void>;
  processNativeQueue(): void;
  resumePlayback(): void;
  pausePlayback(): void;
  stopPlayback(): void;
  handleModelChange(): Promise<void>;
  setLoadingState(isLoading: boolean): void;
  setPlayState(isPlaying: boolean): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'text-to-speech-reader': TextToSpeechReader;
  }
}