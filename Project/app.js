
"use strict";

/* =====================================================
   MY AI STUDIO
   Main Application Controller
   File: app.js
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* =================================================
       1. CONFIGURATION
    ================================================= */

    const STORAGE_KEY = "myAIStudioProjects";
    const SETTINGS_KEY = "myAIStudioSettings";
    const ACTIVE_PAGE_KEY = "myAIStudioActivePage";

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");

    const navLinks = document.querySelectorAll("[data-page]");
    const pageSections = document.querySelectorAll(".page-section");

    const pageTitles = {
        dashboard: "Dashboard",
        story: "Story Generator",
        video: "AI Video Generator",
        voice: "AI Voice Generator",
        editor: "Video Editor",
        projects: "My Projects",
        history: "Generation History",
        settings: "Settings"
    };


    /* =================================================
       2. HELPER FUNCTIONS
    ================================================= */

    function getElement(id) {
        return document.getElementById(id);
    }

    function showToast(message, type = "success") {

        let toast = getElement("appToast");

        if (!toast) {

            toast = document.createElement("div");
            toast.id = "appToast";

            Object.assign(toast.style, {
                position: "fixed",
                bottom: "25px",
                right: "25px",
                zIndex: "99999",
                padding: "13px 20px",
                borderRadius: "10px",
                color: "#ffffff",
                fontSize: "14px",
                maxWidth: "320px",
                opacity: "0",
                transition: "opacity 0.3s ease",
                boxShadow: "0 8px 25px rgba(0,0,0,0.3)"
            });

            document.body.appendChild(toast);
        }

        const colors = {
            success: "#16a34a",
            error: "#dc2626",
            warning: "#d97706",
            info: "#2563eb"
        };

        toast.textContent = message;
        toast.style.background = colors[type] || colors.info;
        toast.style.opacity = "1";

        clearTimeout(toast.hideTimer);

        toast.hideTimer = setTimeout(() => {
            toast.style.opacity = "0";
        }, 3000);
    }


    /* =================================================
       3. PAGE NAVIGATION
    ================================================= */

    function showPage(pageName) {

        const targetPage = getElement(pageName);

        if (!targetPage || !targetPage.classList.contains("page-section")) {
            console.warn("Page not found:", pageName);
            return;
        }

        pageSections.forEach(section => {
            section.style.display = "none";
            section.classList.remove("active");
        });

        targetPage.style.display = "block";
        targetPage.classList.add("active");

        navLinks.forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.page === pageName
            );
        });

        const breadcrumb = getElement("breadcrumbTitle");

        if (breadcrumb) {
            breadcrumb.textContent = pageTitles[pageName] || pageName;
        }

        if (window.innerWidth <= 768 && sidebar) {
            sidebar.classList.remove("open");
        }

        if (menuToggle) {
            menuToggle.setAttribute("aria-expanded", "false");
        }

        try {
            sessionStorage.setItem(ACTIVE_PAGE_KEY, pageName);
        } catch (error) {
            console.warn("Unable to save active page.", error);
        }
    }


    navLinks.forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            const pageName = link.dataset.page;

            if (pageName) {
                showPage(pageName);
            }

        });

    });


    /* =================================================
       4. SIDEBAR MENU
    ================================================= */

    if (menuToggle && sidebar) {

        menuToggle.addEventListener("click", () => {

            const isOpen = sidebar.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

        });

    }


    /* =================================================
       5. INITIAL PAGE
    ================================================= */

    let savedPage = null;

    try {
        savedPage = sessionStorage.getItem(ACTIVE_PAGE_KEY);
    } catch (error) {
        console.warn("Session storage unavailable.");
    }

    if (savedPage && getElement(savedPage)) {
        showPage(savedPage);
    } else {
        showPage("dashboard");
    }


    /* =================================================
       6. PROJECT STORAGE
    ================================================= */

    function getProjects() {

        try {

            const savedProjects = localStorage.getItem(STORAGE_KEY);
            const projects = JSON.parse(savedProjects || "[]");

            return Array.isArray(projects) ? projects : [];

        } catch (error) {

            console.error("Project loading error:", error);
            return [];

        }
    }


    function saveProjects(projects) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(projects)
            );

            return true;

        } catch (error) {

            console.error("Project saving error:", error);

            showToast(
                "Unable to save project. Storage may be full.",
                "error"
            );

            return false;
        }
    }


    /* =================================================
       7. CREATE PROJECT
    ================================================= */

    function createProject(data = {}) {

        const projectId = (
            window.crypto &&
            typeof window.crypto.randomUUID === "function"
        )
            ? window.crypto.randomUUID()
            : `project-${Date.now()}-${Math.random().toString(16).slice(2)}`;

        const project = {

            id: projectId,

            title: data.title || "Untitled Project",

            prompt: data.prompt || "",

            type: data.type || "video",

            language: data.language || "Hindi",

            style: data.style || "Cinematic",

            status: "Created",

            createdAt: new Date().toISOString()

        };

        const projects = getProjects();

        projects.unshift(project);

        if (!saveProjects(projects)) {
            return null;
        }

        return project;
    }


    /* =================================================
       8. RENDER PROJECTS
    ================================================= */

    function renderProjects() {

        const projects = getProjects();

        const containers = [
            getElement("projectList"),
            getElement("recentProjects"),
            getElement("historyList")
        ];

        containers.forEach(container => {

            if (!container) return;

            container.replaceChildren();

            if (projects.length === 0) {

                const emptyMessage = document.createElement("p");

                emptyMessage.className = "empty-message";
                emptyMessage.textContent = "No projects created yet.";

                container.appendChild(emptyMessage);

                return;
            }

            const isRecentContainer =
                container.id === "recentProjects";

            const visibleProjects = isRecentContainer
                ? projects.slice(0, 5)
                : projects;

            visibleProjects.forEach(project => {

                const card = document.createElement("article");
                card.className = "project-item";

                const title = document.createElement("h3");
                title.textContent = project.title;

                const details = document.createElement("p");

                details.textContent =
                    `${project.type} | ${project.language} | ${project.style}`;

                const status = document.createElement("span");
                status.className = "project-status";
                status.textContent = project.status;

                const date = document.createElement("small");

                const createdDate = new Date(project.createdAt);

                date.textContent = Number.isNaN(createdDate.getTime())
                    ? "Date unavailable"
                    : createdDate.toLocaleString();

                const deleteButton = document.createElement("button");

                deleteButton.type = "button";
                deleteButton.textContent = "Delete";
                deleteButton.className = "delete-project-btn";
                deleteButton.dataset.deleteProject = project.id;

                deleteButton.setAttribute(
                    "aria-label",
                    `Delete ${project.title}`
                );

                card.append(
                    title,
                    details,
                    status,
                    date,
                    deleteButton
                );

                container.appendChild(card);

            });

        });

    }


    /* =================================================
       9. MAIN GENERATION FORM
    ================================================= */

    const generationForm = getElement("generationForm");

    if (generationForm) {

        generationForm.addEventListener("submit", event => {

            event.preventDefault();

            const prompt = getElement("mainPrompt")?.value.trim();

            if (!prompt) {

                showToast(
                    "Please enter your prompt first.",
                    "warning"
                );

                getElement("mainPrompt")?.focus();

                return;
            }

            const type =
                getElement("contentType")?.value || "video";

            const language =
                getElement("language")?.value || "Hindi";

            const style =
                getElement("style")?.value || "Cinematic";

            const project = createProject({

                title: prompt.substring(0, 50),
                prompt,
                type,
                language,
                style

            });

            if (!project) return;

            renderProjects();

            showToast("Project created successfully!");

            document.dispatchEvent(
                new CustomEvent("app:generate", {

                    detail: {
                        project,
                        prompt,
                        type,
                        language,
                        style
                    }

                })
            );

            const destination = {
                video: "video",
                voice: "voice",
                story: "story"
            };

            if (destination[type]) {
                showPage(destination[type]);
            }

        });

    }


    /* =================================================
       10. STORY FORM
    ================================================= */

    const storyForm = getElement("storyForm");

    if (storyForm) {

        storyForm.addEventListener("submit", event => {

            event.preventDefault();

            const prompt = getElement("storyPrompt")?.value.trim();

            if (!prompt) {

                showToast(
                    "Please enter a story idea.",
                    "warning"
                );

                getElement("storyPrompt")?.focus();

                return;
            }

            const genre =
                getElement("storyGenre")?.value || "Adventure";

            const language =
                getElement("storyLanguage")?.value || "Hindi";

            const length =
                getElement("storyLength")?.value || "Short";

            const project = createProject({

                title: prompt.substring(0, 50),
                prompt,
                type: "story",
                language,
                style: genre

            });

            if (!project) return;

            renderProjects();

            showToast(
                "Story request prepared. Connect a story AI service to generate the full story.",
                "info"
            );

            document.dispatchEvent(
                new CustomEvent("story:generation-request", {

                    detail: {
                        project,
                        prompt,
                        genre,
                        language,
                        length
                    }

                })
            );

        });

    }


    /* =================================================
       11. DELETE PROJECT
    ================================================= */

    document.addEventListener("click", event => {

        const deleteButton = event.target.closest(
            "[data-delete-project]"
        );

        if (!deleteButton) return;

        const projectId = deleteButton.dataset.deleteProject;

        const confirmed = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmed) return;

        const updatedProjects = getProjects().filter(
            project => project.id !== projectId
        );

        if (saveProjects(updatedProjects)) {

            renderProjects();

            showToast("Project deleted successfully.");

        }

    });


    /* =================================================
       12. CLEAR PROJECT HISTORY
    ================================================= */

    document.addEventListener("click", event => {

        const clearButton = event.target.closest(
            "[data-action='clear-history']"
        );

        if (!clearButton) return;

        const confirmed = window.confirm(
            "Are you sure you want to delete all project history?"
        );

        if (!confirmed) return;

        if (saveProjects([])) {

            renderProjects();

            showToast("Project history cleared.");

        }

    });


    /* =================================================
       13. REFRESH PROJECTS
    ================================================= */

    document.addEventListener("click", event => {

        const refreshButton = event.target.closest(
            "[data-action='refresh-projects']"
        );

        if (!refreshButton) return;

        renderProjects();

        showToast("Projects refreshed.", "info");

    });


    /* =================================================
       14. SETTINGS SAVE
    ================================================= */

    const settingsForm = getElement("settingsForm");

    if (settingsForm) {

        settingsForm.addEventListener("submit", event => {

            event.preventDefault();

            const settings = {};

            settingsForm.querySelectorAll(
                "input, select, textarea"
            ).forEach(element => {

                if (!element.name) return;

                settings[element.name] =
                    element.type === "checkbox"
                        ? element.checked
                        : element.value;

            });

            try {

                localStorage.setItem(
                    SETTINGS_KEY,
                    JSON.stringify(settings)
                );

                showToast("Settings saved successfully.");

            } catch (error) {

                console.error("Settings save error:", error);

                showToast(
                    "Unable to save settings.",
                    "error"
                );

            }

        });

    }


    /* =================================================
       15. LOAD SETTINGS
    ================================================= */

    function loadSettings() {

        try {

            const settings = JSON.parse(
                localStorage.getItem(SETTINGS_KEY) || "{}"
            );

            Object.entries(settings).forEach(([name, value]) => {

                const elements = document.querySelectorAll("[name]");

                const element = Array.from(elements).find(
                    item => item.name === name
                );

                if (!element) return;

                if (element.type === "checkbox") {
                    element.checked = Boolean(value);
                } else {
                    element.value = value;
                }

            });

        } catch (error) {

            console.error("Settings loading error:", error);

        }

    }


    /* =================================================
       16. INITIALIZE APPLICATION
    ================================================= */

    loadSettings();

    renderProjects();


    /* =================================================
       17. GLOBAL APP API
    ================================================= */

    window.AIStudio = {

        showPage,
        showToast,

        getProjects,
        saveProjects,
        createProject,
        renderProjects

    };


    console.log("My AI Studio initialized successfully.");

});
