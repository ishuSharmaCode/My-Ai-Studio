
"use strict";

/* ==========================================
   MY AI STUDIO - VIDEO EDITOR
   File: editor.js
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // 1. DOM ELEMENTS

    const videoInput =
        document.getElementById("videoUpload") ||
        document.getElementById("editorUpload");

    const video = document.getElementById("videoPreview");

    const playButton = document.getElementById("playBtn");
    const pauseButton = document.getElementById("pauseBtn");
    const stopButton = document.getElementById("stopBtn");

    const seekBar = document.getElementById("seekBar");
    const volumeSlider = document.getElementById("volumeSlider");
    const muteButton = document.getElementById("muteBtn");
    const speedSelect = document.getElementById("playbackSpeed");

    const currentTimeElement = document.getElementById("currentTime");
    const durationElement = document.getElementById("duration");

    const trimStartInput = document.getElementById("trimStart");
    const trimEndInput = document.getElementById("trimEnd");
    const trimButton = document.getElementById("trimPreviewBtn");

    const resetButton = document.getElementById("resetEditorBtn");

    const filterSelect = document.getElementById("videoFilter");
    const brightnessSlider = document.getElementById("brightnessSlider");
    const contrastSlider = document.getElementById("contrastSlider");
    const saturationSlider = document.getElementById("saturationSlider");

    const rotateButton = document.getElementById("rotateBtn");
    const flipButton = document.getElementById("flipBtn");
    const fullscreenButton = document.getElementById("fullscreenBtn");

    const fileNameElement = document.getElementById("editorFileName");
    const editorStatus = document.getElementById("editorStatus");


    // 2. EDITOR STATE

    let videoURL = null;
    let trimStart = 0;
    let trimEnd = 0;
    let rotation = 0;
    let flipped = false;
    let isTrimPreview = false;
    let previousVolume = 1;


    // 3. STATUS NOTIFICATION

    function showStatus(message, type = "info") {

        if (editorStatus) {
            editorStatus.textContent = message;
            editorStatus.dataset.status = type;
        } else if (window.AIStudio?.showToast) {
            window.AIStudio.showToast(message, type);
        }

    }


    // 4. TIME FORMATTER

    function formatTime(seconds) {

        if (!Number.isFinite(seconds)) return "00:00";

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);

        return (
            String(minutes).padStart(2, "0") +
            ":" +
            String(remainingSeconds).padStart(2, "0")
        );

    }


    // 5. UPDATE TIMELINE

    function updateTimeline() {

        if (!video || !Number.isFinite(video.duration)) return;

        if (seekBar) {
            seekBar.max = video.duration;
            seekBar.value = video.currentTime;
        }

        if (currentTimeElement) {
            currentTimeElement.textContent =
                formatTime(video.currentTime);
        }

        if (durationElement) {
            durationElement.textContent =
                formatTime(video.duration);
        }

    }


    // 6. VIDEO FILE UPLOAD

    function loadVideo(file) {

        if (!file) return;

        if (!file.type.startsWith("video/")) {
            showStatus("Please select a valid video file.", "error");
            return;
        }

        const maxFileSize = 500 * 1024 * 1024;

        if (file.size > maxFileSize) {
            showStatus("Video size must be below 500 MB.", "error");
            return;
        }

        if (!video) {
            showStatus("Video preview element was not found.", "error");
            return;
        }

        if (videoURL) {
            URL.revokeObjectURL(videoURL);
        }

        videoURL = URL.createObjectURL(file);

        video.src = videoURL;
        video.load();

        if (fileNameElement) {
            fileNameElement.textContent = file.name;
        }

        showStatus("Loading video...", "info");

    }

    if (videoInput) {
        videoInput.addEventListener("change", event => {
            loadVideo(event.target.files?.[0]);
        });
    }


    // 7. VIDEO LOADED

    if (video) {

        video.addEventListener("loadedmetadata", () => {

            trimStart = 0;
            trimEnd = video.duration;
            isTrimPreview = false;

            if (trimStartInput) trimStartInput.value = 0;
            if (trimEndInput) trimEndInput.value = video.duration;

            updateTimeline();

            showStatus("Video loaded successfully.", "success");

        });

        video.addEventListener("timeupdate", () => {

            updateTimeline();

            if (isTrimPreview && video.currentTime >= trimEnd) {
                video.pause();
                video.currentTime = trimStart;
            }

        });

        video.addEventListener("ended", () => {
            showStatus("Video playback completed.");
        });

        video.addEventListener("error", () => {
            showStatus("Unable to load this video format.", "error");
        });

    }


    // 8. PLAY VIDEO

    async function playVideo() {

        if (!video || !video.src) {
            showStatus("Upload a video first.", "warning");
            return;
        }

        try {

            if (isTrimPreview && video.currentTime >= trimEnd) {
                video.currentTime = trimStart;
            }

            await video.play();
            showStatus("Video playing.", "success");

        } catch (error) {

            console.error("Playback error:", error);
            showStatus("Unable to play video.", "error");

        }

    }

    playButton?.addEventListener("click", playVideo);


    // 9. PAUSE VIDEO

    function pauseVideo() {

        if (!video) return;

        video.pause();
        showStatus("Video paused.");

    }

    pauseButton?.addEventListener("click", pauseVideo);


    // 10. STOP VIDEO

    function stopVideo() {

        if (!video) return;

        video.pause();
        video.currentTime = 0;

        isTrimPreview = false;

        updateTimeline();
        showStatus("Video stopped.");

    }

    stopButton?.addEventListener("click", stopVideo);


    // 11. SEEK VIDEO

    seekBar?.addEventListener("input", () => {

        if (!video || !video.duration) return;

        isTrimPreview = false;
        video.currentTime = Number(seekBar.value);

        updateTimeline();

    });


    // 12. VOLUME CONTROL

    if (video && volumeSlider) {

        volumeSlider.addEventListener("input", () => {

            const volume = Number(volumeSlider.value);

            video.volume = Math.max(0, Math.min(1, volume));
            video.muted = video.volume === 0;

            if (video.volume > 0) {
                previousVolume = video.volume;
            }

        });

    }


    // 13. MUTE / UNMUTE

    muteButton?.addEventListener("click", () => {

        if (!video) return;

        video.muted = !video.muted;

        if (!video.muted && video.volume === 0) {
            video.volume = previousVolume || 1;
        }

        showStatus(video.muted ? "Video muted." : "Video sound enabled.");

    });


    // 14. PLAYBACK SPEED

    if (speedSelect && video) {

        speedSelect.addEventListener("change", () => {

            const speed = Number(speedSelect.value);

            const allowedSpeeds = [
                0.25, 0.5, 0.75, 1,
                1.25, 1.5, 1.75, 2
            ];

            if (!allowedSpeeds.includes(speed)) {
                video.playbackRate = 1;
                return;
            }

            video.playbackRate = speed;

            showStatus(`Playback speed: ${speed}x`);

        });

    }


    // 15. TRIM PREVIEW

    function previewTrim() {

        if (!video || !video.duration) {
            showStatus("Upload a video before trimming.", "warning");
            return;
        }

        const start = Number(trimStartInput?.value ?? 0);
        const end = Number(trimEndInput?.value ?? video.duration);

        if (
            !Number.isFinite(start) ||
            !Number.isFinite(end) ||
            start < 0 ||
            end > video.duration ||
            start >= end
        ) {
            showStatus("Please enter valid trim start and end times.", "error");
            return;
        }

        trimStart = start;
        trimEnd = end;
        isTrimPreview = true;

        video.pause();
        video.currentTime = trimStart;

        showStatus(
            `Trim preview: ${formatTime(start)} - ${formatTime(end)}`,
            "success"
        );

    }

    trimButton?.addEventListener("click", previewTrim);


    // 16. VIDEO FILTERS

    function applyFilters() {

        if (!video) return;

        const brightness = Number(brightnessSlider?.value ?? 100);
        const contrast = Number(contrastSlider?.value ?? 100);
        const saturation = Number(saturationSlider?.value ?? 100);

        const filters = [];

        if (filterSelect?.value && filterSelect.value !== "none") {
            filters.push(filterSelect.value);
        }

        filters.push(
            `brightness(${brightness}%)`,
            `contrast(${contrast}%)`,
            `saturate(${saturation}%)`
        );

        video.style.filter = filters.join(" ");

    }

    [
        brightnessSlider,
        contrastSlider,
        saturationSlider,
        filterSelect
    ].forEach(control => {

        control?.addEventListener("input", applyFilters);
        control?.addEventListener("change", applyFilters);

    });


    // 17. ROTATE VIDEO

    rotateButton?.addEventListener("click", () => {

        if (!video) return;

        rotation = (rotation + 90) % 360;

        updateTransform();
        showStatus("Video rotated.");

    });


    // 18. FLIP VIDEO

    flipButton?.addEventListener("click", () => {

        if (!video) return;

        flipped = !flipped;

        updateTransform();
        showStatus("Video flip updated.");

    });


    function updateTransform() {

        if (!video) return;

        const scaleX = flipped ? -1 : 1;

        video.style.transform =
            `rotate(${rotation}deg) scaleX(${scaleX})`;

    }


    // 19. FULLSCREEN

    fullscreenButton?.addEventListener("click", async () => {

        if (!video) return;

        try {

            if (!document.fullscreenElement) {
                await video.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }

        } catch (error) {

            console.error("Fullscreen error:", error);
            showStatus("Fullscreen is not available.", "error");

        }

    });


    // 20. RESET EDITOR

    function resetEditor() {

        if (video) {

            video.pause();
            video.currentTime = 0;
            video.playbackRate = 1;
            video.volume = 1;
            video.muted = false;

            video.style.filter = "none";
            video.style.transform = "none";

        }

        if (speedSelect) speedSelect.value = "1";
        if (volumeSlider) volumeSlider.value = "1";

        if (brightnessSlider) brightnessSlider.value = 100;
        if (contrastSlider) contrastSlider.value = 100;
        if (saturationSlider) saturationSlider.value = 100;

        if (filterSelect) filterSelect.value = "none";

        rotation = 0;
        flipped = false;
        isTrimPreview = false;
        previousVolume = 1;

        if (video?.duration) {

            trimStart = 0;
            trimEnd = video.duration;

            if (trimStartInput) trimStartInput.value = 0;
            if (trimEndInput) trimEndInput.value = video.duration;

        }

        updateTimeline();
        showStatus("Editor settings reset.");

    }

    resetButton?.addEventListener("click", resetEditor);


    // 21. KEYBOARD SHORTCUTS

    document.addEventListener("keydown", event => {

        const target = event.target;

        if (
            target instanceof HTMLInputElement ||
            target instanceof HTMLTextAreaElement ||
            target instanceof HTMLSelectElement ||
            target?.isContentEditable
        ) {
            return;
        }

        if (!video || !video.src) return;

        if (event.code === "Space") {

            event.preventDefault();

            if (video.paused) {
                playVideo();
            } else {
                pauseVideo();
            }

        }

        if (event.code === "ArrowRight") {
            video.currentTime = Math.min(
                video.duration,
                video.currentTime + 5
            );
        }

        if (event.code === "ArrowLeft") {
            video.currentTime = Math.max(
                0,
                video.currentTime - 5
            );
        }

    });


    // 22. CLEANUP OBJECT URL

    window.addEventListener("beforeunload", () => {

        if (videoURL) {
            URL.revokeObjectURL(videoURL);
        }

    });


    // 23. GLOBAL EDITOR FUNCTIONS

    window.AIEditor = {

        loadVideo,
        play: playVideo,
        pause: pauseVideo,
        stop: stopVideo,
        reset: resetEditor,
        previewTrim,
        applyFilters,

        getVideo: () => video,

        getTrim: () => ({
            start: trimStart,
            end: trimEnd
        })

    };


    console.log("My AI Studio Video Editor initialized successfully.");

});
