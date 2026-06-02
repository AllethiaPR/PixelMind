/**
 * PixelMind — Gemini AI Image Generator
 * Vanilla Client-Side JavaScript API Integrator
 */

// Global state variables
let currentRatio = "1:1";
let isGenerating = false;

// Selection Phrases during image generation processes
const LOADING_PHRASES = [
  "Menganalisis deskripsi prompt & presisi gaya...",
  "Merumuskan matriks noise & komposisi warna...",
  "Menerapkan instruksi detail visual ke model Gemini...",
  "Dekode data render pixel output...",
  "Menyelesaikan tekstur gambar... hampir siap!"
];

// Wait for DOM content to load fully
document.addEventListener("DOMContentLoaded", () => {
    
    // Core Elements Selection
    const geminiApiKeyInput = document.getElementById("geminiApiKey");
    const btnSaveKey = document.getElementById("btnSaveKey");
    const btnClearKey = document.getElementById("btnClearKey");
    const apiWarning = document.getElementById("apiWarning");
    
    const promptInput = document.getElementById("promptInput");
    const charCount = document.getElementById("charCount");
    const styleSelector = document.getElementById("styleSelector");
    const ratioButtons = document.querySelectorAll(".ratio-btn");
    const btnGenerate = document.getElementById("btnGenerate");
    const btnText = document.getElementById("btnText");
    const btnIcon = document.getElementById("btnIcon");
    
    // Preview States Elements
    const previewIdle = document.getElementById("previewIdle");
    const previewLoading = document.getElementById("previewLoading");
    const previewSuccess = document.getElementById("previewSuccess");
    const loadingPhrase = document.getElementById("loadingPhrase");
    
    const outputImage = document.getElementById("outputImage");
    const resultPrompt = document.getElementById("resultPrompt");
    const resultMeta = document.getElementById("resultMeta");
    const btnCopyPrompt = document.getElementById("btnCopyPrompt");
    const btnDownload = document.getElementById("btnDownload");
    
    // Toast Container elements
    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toastMessage");
    const toastIcon = document.getElementById("toastIcon");

    // --- TOAST NOTIFICATIONS HELPER ---
    function showToast(message, type = "success") {
        toastMessage.textContent = message;
        if (type === "error") {
            toastIcon.textContent = "❌";
            toast.style.borderColor = "rgba(239, 68, 68, 0.3)";
            toast.style.background = "rgba(220, 38, 38, 0.95)";
        } else if (type === "info") {
            toastIcon.textContent = "ℹ️";
            toast.style.borderColor = "rgba(59, 130, 246, 0.3)";
            toast.style.background = "rgba(30, 41, 59, 0.95)";
        } else {
            toastIcon.textContent = "🎉";
            toast.style.borderColor = "rgba(139, 92, 246, 0.3)";
            toast.style.background = "rgba(109, 40, 217, 0.95)";
        }
        
        toast.classList.add("show-toast");
        setTimeout(() => {
            toast.classList.remove("show-toast");
        }, 3500);
    }

    // --- LOCAL STORAGE KEY MANAGER ---
    function initApiKey() {
        const savedKey = localStorage.getItem("pixelmind_api_key");
        if (savedKey) {
            geminiApiKeyInput.value = savedKey;
            apiWarning.classList.add("hidden");
        } else {
            apiWarning.classList.remove("hidden");
        }
    }

    // Save key action
    btnSaveKey.addEventListener("click", () => {
        const key = geminiApiKeyInput.value.trim();
        if (!key) {
            showToast("Harap masukkan Gemini API Key terlebih dahulu!", "error");
            return;
        }
        localStorage.setItem("pixelmind_api_key", key);
        apiWarning.classList.add("hidden");
        showToast("Gemini API Key tersimpan dengan aman!", "success");
    });

    // Clear key action
    btnClearKey.addEventListener("click", () => {
        geminiApiKeyInput.value = "";
        localStorage.removeItem("pixelmind_api_key");
        apiWarning.classList.remove("hidden");
        showToast("Gemini API Key dihapus secara permanen.", "info");
    });

    // --- PROMPT TEXT CHARACTER COUNT ---
    promptInput.addEventListener("input", () => {
        const len = promptInput.value.length;
        charCount.textContent = `${len}/500`;
    });

    // Global action for appending shortcut keywords
    window.appendTag = function(tag) {
        const currentVal = promptInput.value.trim();
        if (!currentVal) {
            promptInput.value = tag;
        } else if (currentVal.endsWith(",")) {
            promptInput.value = `${currentVal} ${tag}`;
        } else {
            promptInput.value = `${currentVal}, ${tag}`;
        }
        promptInput.focus();
        // Update character count
        charCount.textContent = `${promptInput.value.length}/500`;
        showToast(`Kata kunci "${tag}" ditambahkan!`, "info");
    };

    // --- ASPECT RATIO SELECTION ---
    ratioButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            // Remove active classes
            ratioButtons.forEach(b => {
                b.className = "ratio-btn p-2 border border-brand-border bg-brand-dark/40 text-gray-400 rounded-xl flex flex-col items-center justify-center gap-1.5 transition hover:border-brand-purple hover:text-white";
            });
            // Update current active button
            btn.className = "ratio-btn p-2 border border-brand-purple bg-brand-purple/10 text-white rounded-xl flex flex-col items-center justify-center gap-1.5 transition";
            currentRatio = btn.getAttribute("data-ratio");
        });
    });

    // --- GENERATE ACTION RUNNER ---
    btnGenerate.addEventListener("click", async () => {
        const apiKey = localStorage.getItem("pixelmind_api_key");
        if (!apiKey) {
            showToast("Gemini API Key belum dimasukkan! Masukkan di bagian atas.", "error");
            geminiApiKeyInput.focus();
            return;
        }

        const prompt = promptInput.value.trim();
        if (!prompt) {
            showToast("Prompt tidak boleh kosong, harap isi deskripsi gambar terlebih dahulu!", "error");
            promptInput.focus();
            return;
        }

        // Lock UI button state
        isGenerating = true;
        btnGenerate.disabled = true;
        btnText.textContent = "Melukis Gambar AI...";
        btnIcon.textContent = "⏳";

        // Toggle UI panels views
        previewIdle.classList.add("hidden");
        previewSuccess.classList.add("hidden");
        previewLoading.classList.remove("hidden");

        // Rotate loading descriptions phrases
        let phraseIndex = 0;
        loadingPhrase.textContent = LOADING_PHRASES[0];
        const phraseInterval = setInterval(() => {
            if (phraseIndex < LOADING_PHRASES.length - 1) {
                phraseIndex++;
                loadingPhrase.textContent = LOADING_PHRASES[phraseIndex];
            }
        }, 1800);

        try {
            // Stylize the user prompt using dropdown preset selections
            const style = styleSelector.value;
            let fullPrompt = prompt;
            if (style !== "Photorealistic") {
                fullPrompt = `${prompt}, in high resolution detail of ${style} painting style`;
            } else {
                fullPrompt = `${prompt}, photorealistic look, detailed DSLR photo, studio lighting, hyper detailed texture`;
            }

            // Endpoint directly connects to Gemini 2.5 flash image endpoint
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${apiKey}`;

            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [
                                { text: fullPrompt }
                            ]
                        }
                    ],
                    config: {
                        imageConfig: {
                            aspectRatio: currentRatio
                        }
                    }
                })
            });

            clearInterval(phraseInterval);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error?.message || "Terjadi kegagalan komunikasi dengan system API Gemini.");
            }

            // Extract the base64 encoded image content from prompt response candidate
            let base64Image = null;
            if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                const parts = data.candidates[0].content.parts;
                for (const part of parts) {
                    if (part.inlineData) {
                        base64Image = part.inlineData.data;
                        break;
                    }
                }
            }

            if (!base64Image) {
                throw new Error("Gambar gagal dirender oleh Gemini. Silahkan ganti kombinasi kata kunci Anda.");
            }

            // Successfully retrieved image render URL
            const finalImageUrl = `data:image/png;base64,${base64Image}`;
            
            // Set elements content and triggers
            outputImage.src = finalImageUrl;
            resultPrompt.textContent = prompt;
            resultMeta.textContent = `Model: gemini-2.5-flash-image • Rasio: ${currentRatio} • Gaya: ${style} • Format: PNG`;
            
            // Show result
            previewLoading.classList.add("hidden");
            previewSuccess.classList.remove("hidden");
            showToast("Seni Gambar Anda sukses digenerate!", "success");

            // Key Bindings for downloads and copy actions
            btnCopyPrompt.onclick = () => {
                navigator.clipboard.writeText(prompt);
                showToast("Prompt berhasil disalin ke clipboard!", "success");
            };

            btnDownload.onclick = () => {
                const link = document.createElement("a");
                link.href = finalImageUrl;
                link.download = `pixelmind-style-${style.toLowerCase().replace(" ", "-")}-${Date.now()}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                showToast("Berhasil terunduh!", "success");
            };

        } catch (error) {
            clearInterval(phraseInterval);
            console.error("Gemini Generate Error: ", error);
            
            // Setup UI for failed states view fallback
            previewLoading.classList.add("hidden");
            previewIdle.classList.remove("hidden");
            showToast(error.message || "Gagal membangun render gambar.", "error");
        } finally {
            // Reset button active locks state
            isGenerating = false;
            btnGenerate.disabled = false;
            btnText.textContent = "Generate Gambar AI";
            btnIcon.textContent = "✨";
        }
    });

    // Initialize API key
    initApiKey();

});
