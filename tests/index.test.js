import { jest } from '@jest/globals';
import '../src/index.js';

describe('TextToSpeechReader Web Component', () => {
  let element;

  beforeAll(() => {
    // 1. Mock Web Audio API
    window.AudioContext = jest.fn().mockImplementation(() => ({
      createBuffer: jest.fn(),
      createBufferSource: jest.fn(() => ({
        connect: jest.fn(),
        start: jest.fn(),
        stop: jest.fn(),
        playbackRate: { value: 1 }
      })),
      destination: {}
    }));
    window.webkitAudioContext = window.AudioContext;

    // 2. Mock SpeechSynthesis API
    window.speechSynthesis = {
      getVoices: jest.fn(() => []),
      speak: jest.fn(),
      cancel: jest.fn(),
      pause: jest.fn(),
      resume: jest.fn(),
      onvoiceschanged: null
    };
  });

  beforeEach(() => {
    // Create the component and append it to the test DOM
    element = document.createElement('text-to-speech-reader');
    document.body.appendChild(element);
  });

  afterEach(() => {
    // Clean up
    if (element) {
      document.body.removeChild(element);
    }
  });

  test('should register as a custom element', () => {
    expect(customElements.get('text-to-speech-reader')).toBeDefined();
  });

  test('should render shadow DOM with essential UI elements', () => {
    expect(element.shadowRoot).toBeTruthy();
    
    const playBtn = element.shadowRoot.getElementById('play-btn');
    const stopBtn = element.shadowRoot.getElementById('stop-btn');
    const statusBadge = element.shadowRoot.getElementById('status');
    const speedSlider = element.shadowRoot.getElementById('speed-slider');
    
    expect(playBtn).not.toBeNull();
    expect(stopBtn).not.toBeNull();
    expect(speedSlider).not.toBeNull();
    expect(statusBadge.textContent).toBe('Idle');
  });

  test('should inform when no text is found to read', () => {
    const playBtn = element.shadowRoot.getElementById('play-btn');
    
    // Simulate clicking play
    playBtn.click();
    
    // Since there are no <p> or <article> tags in our mock document body,
    // the component should instantly determine there's no text found.
    const statusBadge = element.shadowRoot.getElementById('status');
    expect(statusBadge.textContent).toBe('No text found');
  });
});
