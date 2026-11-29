
"use strict";

/* =====================================================
   MY AI STUDIO - AI VIDEO GENERATOR
   File: video.js
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* =================================================
       1. DOM ELEMENTS
    ================================================= */

    const promptInput =
        document.getElementById("videoPrompt") ||
        document.getElementById("videoDescription");

    const generateButton =
        document.getElementById("generateVideoBtn") ||
        document.getElementById("createVideoBtn");

    const durationSelect =
        document.getElementById("videoDuration");

    const aspectRatioSelect =
        document.getElementById("aspectRatio");

    const styleSelect =
        document.getElementById("videoStyle");

    const modelSelect =
        document.getElementById("videoModel");

    const negativePromptInput =
        document.getElementById("negativePrompt");

    const statusElement =
        document.getElementById("videoStatus");

    const resultContainer =
        document.getElementById("videoResult");

    const previewVideo =
        document.getElementById("generatedVideo");

    const downloadButton =
        document.getElementById("downloadVideoBtn");

    const characterCount =
        document.getElementById("videoCharacterCount");

    const progressBar =
        document.getElementById("videoProgress");

    const progressText =
        document.getElementById("videoProgressText");

    const cancelButton =
        document.getElementById("cancelVideoBtn");

    const clearButton =
        document.getElementById("clearVideoBtn");


    /* =================================================
       2. GENERATOR STATE
    ================================================= */

    const MAX_PROMPT_LENGTH = 2000;

    let currentVideoURL = null;
    let currentAbortController = null;
    let isGenerating = false;
    let generationCancelled = false;


    /* =================================================
       3. STATUS MANAGEMENT
    ================================================= */

    function updateStatus(message, type = "info") {

        if (statusElement) {

            statusElement.textContent = message;
            statusElement.dataset.status = type;

        } else if (window.AIStudio?.showToast) {

            window.AIStudio.showToast(message, type);

        }

    }


    /* =================================================
       4. CHARACTER COUNTER
    ================================================= */

    function updateCharacterCount() {

        if (!promptInput || !characterCount) return;

        const count = promptInput.value.length;

        characterCount.textContent =
            `${count}/${MAX_PROMPT_LENGTH} characters`;

        characterCount.style.color =
            count >= MAX_PROMPT_LENGTH
                ? "#ff647c"
                : "";

    }

    if (promptInput) {

        promptInput.maxLength = MAX_PROMPT_LENGTH;

        promptInput.addEventListener(
            "input",
            updateCharacterCount
        );

        updateCharacterCount();

    }


    /* =================================================
       5. GET VIDEO SETTINGS
    ================================================= */

    function getVideoSettings() {

        return {

            prompt: promptInput?.value.trim() || "",

            negativePrompt:
                negativePromptInput?.value.trim() || "",

            duration:
                Number(durationSelect?.value || 5),

            aspectRatio:
                aspectRatioSelect?.value || "16:9",

            style:
                styleSelect?.value || "Cinematic",

            model:
                modelSelect?.value || "default"

        };

    }


    /* =================================================
       6. VALIDATE SETTINGS
    ================================================= */

    function validateSettings(settings) {

        if (!settings.prompt) {

            updateStatus(
                "Please enter a video prompt.",
                "error"
            );

            promptInput?.focus();

            return false;
        }

        if (settings.prompt.length < 10) {

            updateStatus(
                "Please enter a more descriptive prompt.",
                "warning"
            );

            promptInput?.focus();

            return false;
        }

        if (settings.prompt.length > MAX_PROMPT_LENGTH) {

            updateStatus(
                "Prompt exceeds the character limit.",
                "error"
            );

            return false;
        }

        if (
            !Number.isFinite(settings.duration) ||
            settings.duration <= 0
        ) {

            updateStatus(
                "Please select a valid video duration.",
                "error"
            );

            return false;
        }

        if (
            !["16:9", "9:16", "1:1"].includes(settings.aspectRatio)
        ) {

            updateStatus(
                "Please select a valid aspect ratio.",
                "error"
            );

            return false;
        }

        return true;

    }


    /* =================================================
       7. PROGRESS MANAGEMENT
    ================================================= */

    function updateProgress(value, message = "") {

        const percentage = Math.max(
            0,
            Math.min(100, Number(value) || 0)
        );

        if (progressBar) {

            if (progressBar.tagName === "PROGRESS") {

                progressBar.value = percentage;

            } else {

                progressBar.style.width =
                    `${percentage}%`;

            }

        }

        if (progressText) {

            progressText.textContent =
                message || `${percentage}%`;

        }

    }


    /* =================================================
       8. BUTTON STATE
    ================================================= */

    function setGeneratingState(state) {

        isGenerating = state;

        if (generateButton) {

            generateButton.disabled = state;

            generateButton.textContent = state
                ? "Preparing..."
                : "Generate Video";

        }

        if (cancelButton) {

            cancelButton.disabled = !state;

        }

    }


    /* =================================================
       9. GENERATE VIDEO REQUEST
    ================================================= */

    async function generateVideo(settings = null) {

        if (isGenerating) {

            updateStatus(
                "A generation request is already running.",
                "warning"
            );

            return;
        }

        const videoSettings =
            settings || getVideoSettings();

        if (!validateSettings(videoSettings)) {
            return;
        }

        /*
          Actual AI video generation needs:
          1. AI video provider
          2. API credentials
          3. Secure backend server

          This frontend prepares the request.
          It does not generate a fake video.
        */

        currentAbortController = new AbortController();

        generationCancelled = false;

        setGeneratingState(true);

        updateProgress(0, "Preparing request...");

        updateStatus(
            "Preparing your video generation request...",
            "info"
        );

        const requestData = {

            prompt: videoSettings.prompt,

            negativePrompt: videoSettings.negativePrompt,

            duration: videoSettings.duration,

            aspectRatio: videoSettings.aspectRatio,

            style: videoSettings.style,

            model: videoSettings.model,

            signal: currentAbortController.signal

        };

        try {

            if (currentAbortController.signal.aborted) {
                throw new DOMException(
                    "Request cancelled.",
                    "AbortError"
                );
            }

            document.dispatchEvent(
                new CustomEvent("video:generation-request", {
                    detail: requestData
                })
            );

            updateProgress(5, "Request prepared");

            updateStatus(
                "Request prepared. Connect an AI video API to generate the actual video.",
                "info"
            );

        } catch (error) {

            if (error.name === "AbortError") {

                updateStatus(
                    "Video request cancelled.",
                    "warning"
                );

            } else {

                console.error("Video request error:", error);

                updateStatus(
                    "Unable to prepare video request.",
                    "error"
                );

            }

        } finally {

            setGeneratingState(false);

            currentAbortController = null;

        }

    }


    /* =================================================
       10. GENERATE BUTTON
    ================================================= */

    if (generateButton) {

        generateButton.addEventListener("click", () => {

            generateVideo();

        });

    }


    /* =================================================
       11. CANCEL GENERATION
    ================================================= */

    function cancelGeneration() {

        if (!isGenerating || !currentAbortController) {
            return;
        }

        generationCancelled = true;

        currentAbortController.abort();

        currentAbortController = null;

        setGeneratingState(false);

        updateProgress(0, "Cancelled");

        updateStatus(
            "Generation request cancelled.",
            "warning"
        );

    }

    if (cancelButton) {

        cancelButton.addEventListener(
            "click",
            cancelGeneration
        );

    }


    /* =================================================
       12. DISPLAY GENERATED VIDEO
    ================================================= */

    function displayVideo(videoURL) {

        if (!videoURL) {

            updateStatus(
                "No video URL was provided.",
                "error"
            );

            return;
        }

        if (!previewVideo) {

            updateStatus(
                "Video preview element not found.",
                "error"
            );

            return;
        }

        let parsedURL;

        try {

            parsedURL = new URL(videoURL, window.location.href);

        } catch (error) {

            updateStatus(
                "Invalid video URL.",
                "error"
            );

            return;
        }

        if (
            !["http:", "https:", "blob:"].includes(parsedURL.protocol)
        ) {

            updateStatus(
                "Unsupported video URL.",
                "error"
            );

            return;
        }

        previewVideo.src = parsedURL.href;

        previewVideo.load();

        if (resultContainer) {

            resultContainer.style.display = "block";

        }

        if (downloadButton) {

            downloadButton.disabled = false;

        }

        updateProgress(100, "Completed");

        updateStatus(
            "Video is ready for preview.",
            "success"
        );

    }


    /* =================================================
       13. VIDEO PREVIEW EVENTS
    ================================================= */

    if (previewVideo) {

        previewVideo.addEventListener("loadeddata", () => {

            updateStatus(
                "Video preview loaded successfully.",
                "success"
            );

        });

        previewVideo.addEventListener("error", () => {

            updateStatus(
                "Unable to load video preview.",
                "error"
            );

        });

    }


    /* =================================================
       14. DOWNLOAD VIDEO
    ================================================= */

    if (downloadButton) {

        downloadButton.addEventListener("click", () => {

            if (!previewVideo?.src) {

                updateStatus(
                    "No video available to download.",
                    "warning"
                );

                return;
            }

            const link = document.createElement("a");

            link.href = previewVideo.src;

            link.download = "my-ai-video.mp4";

            link.target = "_blank";

            document.body.appendChild(link);

            link.click();

            link.remove();

            updateStatus(
                "Download request started.",
                "success"
            );

        });

    }


    /* =================================================
       15. CLEAR VIDEO RESULT
    ================================================= */

    function clearVideo() {

        if (previewVideo) {

            previewVideo.pause();

            previewVideo.removeAttribute("src");

            previewVideo.load();

        }

        if (currentVideoURL) {

            URL.revokeObjectURL(currentVideoURL);

            currentVideoURL = null;

        }

        if (resultContainer) {

            resultContainer.style.display = "none";

        }

        if (downloadButton) {

            downloadButton.disabled = true;

        }

        updateProgress(0, "Waiting");

        updateStatus(
            "Video preview cleared.",
            "info"
        );

    }


    /* =================================================
       16. CLEAR BUTTON
    ================================================= */

    if (clearButton) {

        clearButton.addEventListener(
            "click",
            clearVideo
        );

    }


    /* =================================================
       17. MAIN APP INTEGRATION
    ================================================= */

    document.addEventListener("app:generate", event => {

        const data = event.detail;

        if (!data || data.type !== "video") return;

        if (promptInput) {

            promptInput.value = data.prompt || "";

            updateCharacterCount();

        }

        updateStatus(
            "Your video prompt is ready.",
            "success"
        );

    });


    /* =================================================
       18. GENERATION COMPLETE EVENT
    ================================================= */

    document.addEventListener(
        "video:generation-complete",
        event => {

            const videoURL = event.detail?.videoUrl;

            if (videoURL) {

                displayVideo(videoURL);

            }

        }
    );


    /* =================================================
       19. GENERATION ERROR EVENT
    ================================================= */

    document.addEventListener(
        "video:generation-error",
        event => {

            const message =
                event.detail?.message ||
                "Video generation failed.";

            setGeneratingState(false);

            updateStatus(message, "error");

        }
    );


    /* =================================================
       20. GLOBAL VIDEO API
    ================================================= */

    window.AIVideo = {

        generate: generateVideo,

        display: displayVideo,

        clear: clearVideo,

        cancel: cancelGeneration,

        getSettings: getVideoSettings,

        getGeneratingStatus: () => isGenerating

    };


    /* =================================================
       21. INITIALIZATION
    ================================================= */

    if (downloadButton) {
        downloadButton.disabled = true;
    }

    if (cancelButton) {
        cancelButton.disabled = true;
    }

    updateProgress(0, "Waiting");

    console.log(
        "My AI Studio Video Generator initialized successfully."
    );

});
