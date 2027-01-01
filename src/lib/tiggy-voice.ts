type Recognizer = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: (event: { results: SpeechRecognitionResultList }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type Recognition = new () => Recognizer;
function engine() {
  const browser = window as Window & {
    SpeechRecognition?: Recognition;
    webkitSpeechRecognition?: Recognition;
  };
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}
export function canListen() {
  return Boolean(engine() && navigator.mediaDevices?.getUserMedia);
}
type Callbacks = {
  preview: (text: string) => void;
  levels: (values: number[]) => void;
  ready: () => void;
  done: (text: string, error?: string) => void;
};
export function listen(callbacks: Callbacks) {
  let closed = false,
    final = "",
    partial = "",
    stream: MediaStream | undefined,
    context: AudioContext | undefined,
    recognition: Recognizer | undefined,
    frame: number | undefined,
    timer: ReturnType<typeof setTimeout> | undefined;
  function close() {
    closed = true;
    clearTimeout(timer);
    if (frame !== undefined) cancelAnimationFrame(frame);
    stream?.getTracks().forEach((t) => t.stop());
    void context?.close().catch(() => {});
    try {
      recognition?.abort();
    } catch {
      /* Already disconnected. */
    }
  }
  function finish(error?: string) {
    if (closed) return;
    close();
    callbacks.done(
      final || partial,
      error ||
        (!final
          ? "I didn’t catch that. Try again or edit the text."
          : undefined),
    );
  }
  function stop() {
    if (closed) return;
    if (!recognition) {
      finish("Microphone stopped.");
      return;
    }
    clearTimeout(timer);
    timer = setTimeout(() => finish(), 3000);
    try {
      recognition.stop();
    } catch {
      finish();
    }
  }
  async function start() {
    const Engine = engine();
    if (!Engine) {
      finish("Voice input isn’t supported here. Try typing your question.");
      return;
    }
    try {
      const input = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (closed) {
        input.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = input;
      // Five frequency bands from the supplied prompt component, with more resolution in the speech range.
      if (window.AudioContext) {
        context = new AudioContext();
        const analyser = context.createAnalyser();
        analyser.fftSize = 512;
        context.createMediaStreamSource(input).connect(analyser);
        void context.resume().catch(() => {});
        const data = new Uint8Array(analyser.frequencyBinCount);
        const edges = [1, 3, 6, 12, 23, 48];
        const sample = () => {
          if (closed) return;
          analyser.getByteFrequencyData(data);
          callbacks.levels(
            edges.slice(1).map((end, i) => {
              let sum = 0;
              for (let n = edges[i]; n < end; n++) sum += data[n];
              return Math.min(1, sum / (end - edges[i]) / 190);
            }),
          );
          frame = requestAnimationFrame(sample);
        };
        sample();
      }
      const rec = new Engine();
      recognition = rec;
      rec.lang = "en-GB";
      rec.continuous = false;
      rec.interimResults = true;
      rec.onresult = ({ results }) => {
        if (closed) return;
        const rows = Array.from(results);
        partial = rows
          .map((r) => r[0].transcript)
          .join(" ")
          .trim();
        final = rows.every((r) => r.isFinal) ? partial : "";
        callbacks.preview(partial);
      };
      rec.onerror = ({ error }) =>
        finish(
          error === "not-allowed" || error === "service-not-allowed"
            ? "Allow microphone and speech access in your browser to use voice input."
            : error === "no-speech"
              ? "No speech detected. Tap the microphone to retry."
              : "Speech recognition failed. Try again or type your question.",
        );
      rec.onend = () => finish();
      rec.start();
      if (!closed) {
        callbacks.ready();
        timer = setTimeout(stop, 45000);
      }
    } catch (e) {
      finish(
        (e as Error).name === "NotAllowedError"
          ? "Microphone access was denied. Allow it in your browser or type instead."
          : "Couldn’t start the microphone. Check your input device or type instead.",
      );
    }
  }
  void start();
  return {
    stop,
    cancel: () => {
      if (!closed) close();
    },
  };
}

// SpeechSynthesis exposes word offsets on some devices, but no audio samples.
// Approximate the poses between boundaries at the browser's normal reading speed.
export function mouthPose(text: string, elapsedMs: number) {
  const position = elapsedMs / 74;
  const letter = text[Math.floor(position)]?.toLowerCase();
  if (!letter || !/[a-z0-9]/.test(letter) || /[bmp]/.test(letter)) return 0;
  if (/[ouwq]/.test(letter)) return 3;
  if (/[aehy]/.test(letter)) return 2;
  return 1;
}
