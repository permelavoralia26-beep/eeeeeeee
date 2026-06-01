/**
 * AI Simulator — mimics OpenAI Vision + Whisper + GPT-4o responses
 * In production replace each function body with the real API call.
 */

const AI = (() => {

  /* ── Simulated tag/category bank ─────────────────────────────────── */
  const MOCK_ANALYSES = [
    {
      category: "Natura & Animali",
      tags: ["gatto", "animale domestico", "divano", "interno", "relax", "pelo", "occhi verdi"],
      title: "Gatto Rilassato sul Divano",
      description: "Un elegante gatto si rilassa comodamente sul divano di casa, con uno sguardo curioso verso l'obiettivo. Luce naturale soffusa esalta i dettagli del pelo.",
      suggestedPrice: 4.99,
      priceReason: "Foto simili di gatti si vendono tra €3 e €7. Prezzo consigliato: €4,99."
    },
    {
      category: "Paesaggi & Natura",
      tags: ["giardino", "fiori", "primavera", "verde", "natura", "colori vivaci", "esterno"],
      title: "Giardino in Fiore",
      description: "Un rigoglioso giardino primaverile esplode di colori: rose rosse, margherite bianche e lavanda viola si intrecciano in un trionfo di natura.",
      suggestedPrice: 6.99,
      priceReason: "Foto di giardini e fiori: media €5-€9. Prezzo consigliato: €6,99."
    },
    {
      category: "Architettura & Città",
      tags: ["città", "architettura", "edificio", "urbano", "tramonto", "skyline", "prospettiva"],
      title: "Skyline Urbano al Tramonto",
      description: "Il profilo della città si staglia contro un cielo arancione al tramonto. La luce dorata illumina le facciate degli edifici creando un'atmosfera magica.",
      suggestedPrice: 12.99,
      priceReason: "Foto architetturali urbane: media €10-€18. Prezzo consigliato: €12,99."
    },
    {
      category: "Cibo & Cucina",
      tags: ["cibo", "cucina italiana", "piatto", "gastronomia", "colori vivaci", "fresco"],
      title: "Delizie della Cucina Italiana",
      description: "Un piatto della tradizione italiana fotografato con cura: ingredienti freschi e colori vivaci raccontano la storia del gusto mediterraneo.",
      suggestedPrice: 8.99,
      priceReason: "Foto food di qualità: media €7-€15. Prezzo consigliato: €8,99."
    },
    {
      category: "Ritratti & Persone",
      tags: ["ritratto", "persona", "emozione", "luce naturale", "espressivo"],
      title: "Ritratto Espressivo",
      description: "Un ritratto intenso che cattura un momento autentico. La luce naturale esalta l'espressione del soggetto con delicatezza e profondità.",
      suggestedPrice: 9.99,
      priceReason: "Ritratti artistici: media €8-€15. Prezzo consigliato: €9,99."
    }
  ];

  /* ── Vision Analysis (simulated) ─────────────────────────────────── */
  async function analyzeImage(file) {
    // Simulate network latency
    await delay(1800 + Math.random() * 800);

    // In production:
    // const base64 = await fileToBase64(file);
    // const res = await fetch('/api/ai/analyze-image', {
    //   method: 'POST', body: JSON.stringify({ image: base64 })
    // });
    // return res.json();

    const pick = MOCK_ANALYSES[Math.floor(Math.random() * MOCK_ANALYSES.length)];
    return { ...pick, confidence: 0.87 + Math.random() * 0.12 };
  }

  /* ── Voice Transcription + GPT Metadata (simulated) ─────────────── */
  async function processVoice(transcript) {
    await delay(1200 + Math.random() * 600);

    // In production:
    // const res = await fetch('/api/ai/voice-to-metadata', {
    //   method: 'POST', body: JSON.stringify({ transcript })
    // });
    // return res.json();

    // Simple keyword matching for demo
    const lower = transcript.toLowerCase();
    let result;
    if (lower.includes('gatt') || lower.includes('cane') || lower.includes('animale')) {
      result = MOCK_ANALYSES[0];
    } else if (lower.includes('giardino') || lower.includes('fiore') || lower.includes('pianta')) {
      result = MOCK_ANALYSES[1];
    } else if (lower.includes('città') || lower.includes('palazzo') || lower.includes('edificio')) {
      result = MOCK_ANALYSES[2];
    } else if (lower.includes('cibo') || lower.includes('mangiare') || lower.includes('cucina')) {
      result = MOCK_ANALYSES[3];
    } else {
      result = MOCK_ANALYSES[Math.floor(Math.random() * MOCK_ANALYSES.length)];
    }

    // Personalize title with transcript hint
    const words = transcript.split(' ').slice(0, 4).join(' ');
    return {
      ...result,
      title: result.title,
      description: `${result.description} (Descritto dall'autore: "${words}...")`,
      fromVoice: true
    };
  }

  /* ── Translate (simulated DeepL) ─────────────────────────────────── */
  async function translate(text, targetLang) {
    await delay(600);
    // In production: call /api/translate with DeepL API
    const demos = {
      'en': { prefix: '[EN] ', suffix: ' (auto-translated)' },
      'de': { prefix: '[DE] ', suffix: ' (automatisch übersetzt)' },
      'fr': { prefix: '[FR] ', suffix: ' (traduit automatiquement)' },
      'ja': { prefix: '[JA] ', suffix: '（自動翻訳）' },
      'es': { prefix: '[ES] ', suffix: ' (traducido automáticamente)' },
    };
    const d = demos[targetLang] || { prefix: '', suffix: '' };
    return d.prefix + text + d.suffix;
  }

  /* ── Price Suggestion ────────────────────────────────────────────── */
  async function suggestPrice(category, tags) {
    await delay(400);
    const base = {
      "Natura & Animali": 4.99,
      "Paesaggi & Natura": 6.99,
      "Architettura & Città": 12.99,
      "Cibo & Cucina": 8.99,
      "Ritratti & Persone": 9.99
    };
    const price = base[category] || 7.99;
    const variance = (Math.random() - 0.5) * 2;
    return Math.max(1.99, +(price + variance).toFixed(2));
  }

  /* ── Utility ─────────────────────────────────────────────────────── */
  function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  return { analyzeImage, processVoice, translate, suggestPrice };
})();
