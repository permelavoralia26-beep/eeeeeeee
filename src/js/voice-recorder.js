/**
 * VoiceRecorder — wraps Web Speech API with fallback to MediaRecorder
 * In production, MediaRecorder audio → Whisper API endpoint
 */
const VoiceRecorder = (() => {

  let recognition = null;
  let mediaRecorder = null;
  let chunks = [];
  let onResultCb = null;
  let onErrorCb  = null;
  let onStartCb  = null;
  let onEndCb    = null;

  const hasSpeechAPI = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;

  function init({ onResult, onError, onStart, onEnd }) {
    onResultCb = onResult;
    onErrorCb  = onError;
    onStartCb  = onStart;
    onEndCb    = onEnd;
  }

  function start(lang = 'it-IT') {
    if (hasSpeechAPI) {
      _startSpeechAPI(lang);
    } else {
      _startMediaRecorder();
    }
  }

  function stop() {
    if (recognition) recognition.stop();
    if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
  }

  function _startSpeechAPI(lang) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onstart  = () => onStartCb?.();
    recognition.onend    = () => onEndCb?.();
    recognition.onerror  = e  => onErrorCb?.(e.error);
    recognition.onresult = e  => {
      const transcript = e.results[0][0].transcript;
      onResultCb?.(transcript);
    };

    recognition.start();
  }

  async function _startMediaRecorder() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks = [];
      mediaRecorder = new MediaRecorder(stream);

      mediaRecorder.ondataavailable = e => chunks.push(e.data);
      mediaRecorder.onstart  = () => onStartCb?.();
      mediaRecorder.onstop   = async () => {
        onEndCb?.();
        const blob = new Blob(chunks, { type: 'audio/webm' });
        // In production: upload blob to /api/ai/transcribe (Whisper)
        // For demo: return a placeholder transcript
        onResultCb?.("Questa è una foto del mio giardino con i fiori colorati");
        stream.getTracks().forEach(t => t.stop());
      };

      mediaRecorder.start();
      // Auto-stop after 10 seconds
      setTimeout(() => {
        if (mediaRecorder.state === 'recording') mediaRecorder.stop();
      }, 10000);
    } catch (err) {
      onErrorCb?.(err.message);
    }
  }

  return { init, start, stop };
})();
