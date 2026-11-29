
"use strict";

/* =====================================================
   MY AI STUDIO - VOICE GENERATOR
   File: voice.js
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* =================================================
       1. DOM ELEMENTS
    ================================================= */

    const textInput =
        document.getElementById("voiceText") ||
        document.getElementById("voicePrompt");

    const voiceSelect =
        document.getElementById("voiceSelect");

    const languageSelect =
        document.getElementById("voiceLanguage");

    const speedSlider =
        document.getElementById("voiceSpeed");

    const pitchSlider =
        document.getElementById("voicePitch");

    const speedValue =
        document.getElementById("speedValue");

    const pitchValue =
        document.getElementById("pitchValue");

    const generateButton =
        document.getElementById("generateVoiceBtn");

    const stopButton =
        document.getElementById("stopVoiceBtn");

    const pauseButton =
        document.getElementById("pauseVoiceBtn");

    const resumeButton =
        document.getElementById("resumeVoiceBtn");

    const characterCount =
        document.getElementById("voiceCharacterCount");

    const statusElement =
        document.getElementById("voiceStatus");


    /* =================================================
       2. SPEECH SYNTHESIS SUPPORT
    ================================================= */

    const speechSupported =
        "speechSynthesis" in window &&
        "SpeechSynthesisUtterance" in window;

    let availableVoices = [];
    let currentUtterance = null;
    let currentVoiceIndex = -1;

    const MAX_CHARACTERS = 10000;

    if (!speechSupported) {

        if (statusElement) {
            statusElement.textContent =
                "Your browser does not support voice playback.";

            statusElement.dataset.status = "error";
        }

        console.error("Speech synthesis is not supported.");

        return;
    }

    const speechEngine = window.speechSynthesis;


    /* =================================================
       3. STATUS MANAGEMENT
    ================================================= */

    function showVoiceStatus(message, type = "info") {

        if (statusElement) {

            statusElement.textContent = message;
            statusElement.dataset.status = type;

        } else if (window.AIStudio?.showToast) {

            window.AIStudio.showToast(message, type);

        }

    }

    /* =========================================
       AUDIO DOWNLOAD SUPPORT
    ========================================= */

    const downloadVoiceButton =
        document.getElementById("downloadVoiceBtn");

    let generatedAudioURL = null;

    function setGeneratedAudio(audioSource) {

        if (!downloadVoiceButton || !audioSource) return;

        if (generatedAudioURL) {
            URL.revokeObjectURL(generatedAudioURL);
            generatedAudioURL = null;
        }

        if (audioSource instanceof Blob) {
            generatedAudioURL = URL.createObjectURL(audioSource);
        } else if (
            typeof audioSource === "string" &&
            /^https?:\/\//i.test(audioSource)
        ) {
            generatedAudioURL = audioSource;
        } else {
            showVoiceStatus("Invalid audio file.", "error");
            return;
        }

        downloadVoiceButton.disabled = false;

        showVoiceStatus(
            "Audio file is ready to download.",
            "success"
        );
    }

    if (downloadVoiceButton) {

        downloadVoiceButton.addEventListener("click", () => {

            if (!generatedAudioURL) return;

            const link = document.createElement("a");

            link.href = generatedAudioURL;
            link.download = "my-ai-voice.mp3";

            document.body.appendChild(link);
            link.click();
            link.remove();

        });

    }

    document.addEventListener("voice:audio-ready", event => {

        setGeneratedAudio(
            event.detail?.audioBlob ||
            event.detail?.audioUrl
        );

    });


    /* =================================================
       4. LOAD AVAILABLE VOICES
    ================================================= */

    function loadVoices() {

        availableVoices = speechEngine.getVoices();

        if (!voiceSelect) return;

        const previousVoice = voiceSelect.value;

        voiceSelect.innerHTML = "";

        const selectedLanguage =
            languageSelect?.value || "";

        let filteredVoices = availableVoices;

        if (selectedLanguage) {

            filteredVoices = availableVoices.filter(voice =>
                voice.lang.toLowerCase().startsWith(
                    selectedLanguage.toLowerCase()
                )
            );

        }

        if (filteredVoices.length === 0) {

            const option = document.createElement("option");

            option.value = "";
            option.textContent = availableVoices.length
                ? "No matching voices available"
                : "Loading browser voices...";

            voiceSelect.appendChild(option);

            currentVoiceIndex = -1;

            return;
        }

        filteredVoices.forEach(voice => {

            const originalIndex =
                availableVoices.indexOf(voice);

            const option = document.createElement("option");

            option.value = String(originalIndex);

            option.textContent =
                `${voice.name} (${voice.lang})` +
                (voice.default ? " - Default" : "");

            voiceSelect.appendChild(option);

        });

        const previousStillAvailable =
            filteredVoices.some(voice =>
                String(availableVoices.indexOf(voice)) === previousVoice
            );

        if (previousStillAvailable) {

            voiceSelect.value = previousVoice;

        } else {

            voiceSelect.selectedIndex = 0;

        }

        currentVoiceIndex = Number(voiceSelect.value);

    }

    loadVoices();

    speechEngine.addEventListener(
        "voiceschanged",
        loadVoices
    );


    /* =================================================
       5. LANGUAGE FILTER
    ================================================= */

    if (languageSelect) {

        languageSelect.addEventListener("change", () => {

            loadVoices();

            const languageName =
                languageSelect.selectedOptions[0]?.textContent ||
                languageSelect.value;

            showVoiceStatus(
                `Voice language selected: ${languageName}`,
                "info"
            );

        });

    }


    /* =================================================
       6. VOICE SELECTION
    ================================================= */

    if (voiceSelect) {

        voiceSelect.addEventListener("change", () => {

            currentVoiceIndex = Number(voiceSelect.value);

            const selectedVoice =
                availableVoices[currentVoiceIndex];

            if (selectedVoice) {

                showVoiceStatus(
                    `Selected voice: ${selectedVoice.name}`,
                    "success"
                );

            }

        });

    }


    /* =================================================
       7. CHARACTER COUNTER
    ================================================= */

    function updateCharacterCount() {

        if (!textInput || !characterCount) return;

        const count = textInput.value.length;

        characterCount.textContent =
            `${count}/${MAX_CHARACTERS} characters`;

        if (count > MAX_CHARACTERS) {

            characterCount.style.color = "#ff647c";

        } else {

            characterCount.style.color = "";

        }

    }

    if (textInput) {

        textInput.maxLength = MAX_CHARACTERS;

        textInput.addEventListener(
            "input",
            updateCharacterCount
        );

        updateCharacterCount();

    }


    /* =================================================
       8. SPEED CONTROL
    ================================================= */

    function updateSpeed() {

        if (!speedSlider || !speedValue) return;

        const speed = Number(speedSlider.value);

        speedValue.textContent = `${speed}x`;

    }

    if (speedSlider) {

        speedSlider.addEventListener(
            "input",
            updateSpeed
        );

        updateSpeed();

    }


    /* =================================================
       9. PITCH CONTROL
    ================================================= */

    function updatePitch() {

        if (!pitchSlider || !pitchValue) return;

        const pitch = Number(pitchSlider.value);

        pitchValue.textContent = pitch.toFixed(1);

    }

    if (pitchSlider) {

        pitchSlider.addEventListener(
            "input",
            updatePitch
        );

        updatePitch();

    }


    /* =================================================
       10. STOP VOICE
    ================================================= */

    function stopVoice(showMessage = true) {

        speechEngine.cancel();

        currentUtterance = null;

        if (showMessage) {

            showVoiceStatus(
                "Voice playback stopped.",
                "info"
            );

        }

    }


    /* =================================================
       11. GENERATE VOICE PREVIEW
    ================================================= */

    function generateVoice(text = null, options = {}) {

        const finalText = (
            text !== null
                ? text
                : textInput?.value
        )?.trim();

        if (!finalText) {

            showVoiceStatus(
                "Please enter text to generate voice.",
                "error"
            );

            textInput?.focus();

            return false;
        }

        if (finalText.length > MAX_CHARACTERS) {

            showVoiceStatus(
                "Text exceeds the 10,000 character limit.",
                "error"
            );

            return false;
        }

        stopVoice(false);

        const utterance =
            new SpeechSynthesisUtterance(finalText);

        /* SELECTED VOICE */

        const selectedIndex = voiceSelect
            ? Number(voiceSelect.value)
            : -1;

        const selectedVoice =
            options.voice ||
            availableVoices[selectedIndex];

        if (selectedVoice) {

            utterance.voice = selectedVoice;

        }

        /* LANGUAGE */

        utterance.lang =
            options.language ||
            selectedVoice?.lang ||
            languageSelect?.value ||
            "en-US";

        /* SPEECH SPEED */

        const selectedSpeed =
            Number(options.speed ?? speedSlider?.value ?? 1);

        utterance.rate = Math.max(
            0.1,
            Math.min(10, selectedSpeed)
        );

        /* VOICE PITCH */

        const selectedPitch =
            Number(options.pitch ?? pitchSlider?.value ?? 1);

        utterance.pitch = Math.max(
            0,
            Math.min(2, selectedPitch)
        );

        /* VOLUME */

        utterance.volume = 1;


        /* SPEECH START */

        utterance.onstart = () => {

            currentUtterance = utterance;

            showVoiceStatus(
                "Voice playback started...",
                "success"
            );

        };


        /* SPEECH END */

        utterance.onend = () => {

            if (currentUtterance === utterance) {

                currentUtterance = null;

                showVoiceStatus(
                    "Voice playback completed.",
                    "success"
                );

            }

        };


        /* SPEECH ERROR */

        utterance.onerror = event => {

            if (currentUtterance === utterance) {

                currentUtterance = null;

            }

            if (
                event.error === "canceled" ||
                event.error === "interrupted"
            ) {
                return;
            }

            console.error("Voice error:", event.error);

            showVoiceStatus(
                "Unable to play voice. Try another voice.",
                "error"
            );

        };


        currentUtterance = utterance;

        speechEngine.speak(utterance);

        return true;

    }


    /* =================================================
       12. GENERATE BUTTON
    ================================================= */

    if (generateButton) {

        generateButton.addEventListener("click", () => {

            generateVoice();

        });

    }


    /* =================================================
       13. STOP BUTTON
    ================================================= */

    if (stopButton) {

        stopButton.addEventListener(
            "click",
            () => stopVoice()
        );

    }


    /* =================================================
       14. PAUSE BUTTON
    ================================================= */

    if (pauseButton) {

        pauseButton.addEventListener("click", () => {

            if (
                speechEngine.speaking &&
                !speechEngine.paused
            ) {

                speechEngine.pause();

                showVoiceStatus(
                    "Voice playback paused.",
                    "info"
                );

            }

        });

    }


    /* =================================================
       15. RESUME BUTTON
    ================================================= */

    if (resumeButton) {

        resumeButton.addEventListener("click", () => {

            if (speechEngine.paused) {

                speechEngine.resume();

                showVoiceStatus(
                    "Voice playback resumed.",
                    "success"
                );

            }

        });

    }


    /* =================================================
       16. QUICK VOICE PREVIEW
    ================================================= */

    document.addEventListener("click", event => {

        const previewButton = event.target.closest(
            "[data-voice-preview]"
        );

        if (!previewButton) return;

        const previewText =
            previewButton.dataset.voicePreview;

        if (previewText) {

            generateVoice(previewText);

        }

    });


    /* =================================================
       17. MAIN APP INTEGRATION
    ================================================= */

    document.addEventListener("app:generate", event => {

        const data = event.detail;

        if (!data || data.type !== "voice") return;

        if (textInput) {

            textInput.value = data.prompt || "";

            updateCharacterCount();

        }

        showVoiceStatus(
            "Your voice project is ready. Press Generate Voice to preview.",
            "success"
        );

    });


    /* =================================================
       18. GLOBAL VOICE API
    ================================================= */

    window.AIVoice = {

        generate: generateVoice,

        stop: stopVoice,

        pause: () => speechEngine.pause(),

        resume: () => speechEngine.resume(),

        getVoices: () => [...availableVoices],

        getSelectedVoice: () =>
            availableVoices[currentVoiceIndex] || null,

        getStatus: () => ({

            speaking: speechEngine.speaking,

            paused: speechEngine.paused,

            pending: speechEngine.pending

        })

    };


    /* =================================================
       19. INITIALIZATION
    ================================================= */

    console.log(
        "My AI Studio Voice Module initialized successfully."
    );

});
