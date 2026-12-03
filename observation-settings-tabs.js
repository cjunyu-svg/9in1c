(() => {
    const menu = document.querySelector("[data-obs-settings-tabs]");
    if (!menu) return;

    const tabs = [...menu.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
    const summary = menu.querySelector("summary");
    const shortcut = document.getElementById("obs-open-backup");
    const nativeResume = document.getElementById("obs-resume");
    const localResume = document.getElementById("obs-resume-local");
    const primaryTimer = document.getElementById("bM");

    function select(index, focus) {
        for (let i = 0; i < tabs.length; i++) {
            tabs[i].setAttribute("aria-selected", String(i === index));
            tabs[i].tabIndex = i === index ? 0 : -1;
            panels[i].hidden = i !== index;
        }
        if (focus) tabs[index].focus();
    }

    tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => select(i, true));
        tab.addEventListener("keydown", event => {
            const shift = {ArrowLeft:-1, ArrowRight:1, Home:-i, End:tabs.length-1-i}[event.key];
            if (typeof shift !== "number") return;
            event.preventDefault();
            select((i + shift + tabs.length) % tabs.length, true);
        });
    });

    menu.addEventListener("toggle", () => {
        if (!menu.open) select(0, false);
    });
    menu.addEventListener("keydown", event => {
        if (event.key !== "Escape" || !menu.open) return;
        menu.open = false;
        select(0, false);
        summary.focus();
    });
    shortcut?.addEventListener("click", () => {
        menu.open = true;
        select(1, true);
    });

    function syncResume() {
        // UTC and DTC already let users pause/resume from the timer. The tab
        // also provides that same action without creating a second session.
        const canResume = localResume
            ? Boolean(window.getTime && !window.masterRunning)
            : Boolean(nativeResume && !nativeResume.hidden);
        if (shortcut) shortcut.hidden = !canResume;
        if (localResume) localResume.hidden = !canResume;
    }

    if (nativeResume) {
        new MutationObserver(syncResume).observe(nativeResume, {
            attributes: true, attributeFilter: ["hidden"]
        });
        // Allow ATC's existing resume listener to focus the draft first.
        nativeResume.addEventListener("click", () => requestAnimationFrame(() => {
            if (!nativeResume.hidden) return;
            menu.open = false;
            if (menu.contains(document.activeElement) || document.activeElement === document.body) {
                (primaryTimer && !primaryTimer.disabled && !primaryTimer.classList.contains("disabled")
                    ? primaryTimer : summary).focus();
            }
        }));
    } else if (localResume && primaryTimer) {
        new MutationObserver(syncResume).observe(primaryTimer, {
            childList: true, characterData: true, subtree: true, attributes: true,
            attributeFilter: ["class", "disabled"]
        });
        localResume.addEventListener("click", () => {
            if (!window.getTime || window.masterRunning) return;
            primaryTimer.click();
            menu.open = false;
            primaryTimer.focus();
            syncResume();
        });
    }
    syncResume();
})();
