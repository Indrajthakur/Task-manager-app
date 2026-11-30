
// =================================
// NOTIFICATION SOUND SYSTEM
// =================================

const SOUND_KEY = "task_manager_notification_sound";

const sounds = {
    chime: [
        [660, 0, 0.2],
        [880, 0.2, 0.3]
    ],

    digital: [
        [1000, 0, 0.12],
        [1000, 0.2, 0.12]
    ],

    bell: [
        [880, 0, 0.5],
        [1320, 0, 0.3]
    ],

    alarm: [
        [800, 0, 0.2],
        [1100, 0.25, 0.2],
        [800, 0.5, 0.2],
        [1100, 0.75, 0.2]
    ],

    silent: []
};

let audioContext;

// GET SAVED SOUND

export function getNotificationSound() {
    const saved = localStorage.getItem(SOUND_KEY);

    return Object.hasOwn(sounds, saved)
        ? saved
        : "chime";
}

// PLAY NOTIFICATION SOUND

export async function playNotificationSound(
    sound = getNotificationSound()
) {
    if (sound === "silent") return;

    try {
        const AudioContext =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContext) return;

        audioContext ||= new AudioContext();

        if (audioContext.state === "suspended") {
            await audioContext.resume();
        }

        const notes = sounds[sound] || sounds.chime;
        const now = audioContext.currentTime;

        notes.forEach(([frequency, delay, duration]) => {
            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type =
                sound === "digital" ? "square" : "sine";

            oscillator.frequency.value = frequency;

            oscillator.connect(gain);
            gain.connect(audioContext.destination);

            const start = now + delay;

            gain.gain.setValueAtTime(0.001, start);

            gain.gain.exponentialRampToValueAtTime(
                0.12,
                start + 0.015
            );

            gain.gain.exponentialRampToValueAtTime(
                0.001,
                start + duration
            );

            oscillator.start(start);
            oscillator.stop(start + duration);
        });

    } catch (error) {
        console.warn("Sound playback failed:", error);
    }
}

// =================================
// SOUND SETTINGS ELEMENTS
// =================================

const settingsBtn =
    document.getElementById("soundSettingsBtn");

const modal =
    document.getElementById("soundSettingsModal");

const soundSelect =
    document.getElementById("notificationSound");

const previewBtn =
    document.getElementById("previewSoundBtn");

const saveBtn =
    document.getElementById("saveSoundBtn");

const closeBtn =
    document.getElementById("closeSoundBtn");

// OPEN SETTINGS

settingsBtn?.addEventListener("click", () => {
    soundSelect.value = getNotificationSound();
    modal.showModal();
});

// PREVIEW SOUND

previewBtn?.addEventListener("click", () => {
    playNotificationSound(soundSelect.value);
});

// SAVE PREFERENCES

saveBtn?.addEventListener("click", () => {
    localStorage.setItem(SOUND_KEY, soundSelect.value);

    playNotificationSound(soundSelect.value);

    modal.close();
});

// CLOSE SETTINGS

closeBtn?.addEventListener("click", () => {
    modal.close();
});

// CLOSE WHEN CLICKING OUTSIDE

modal?.addEventListener("click", event => {
    if (event.target === modal) {
        const rect = modal.getBoundingClientRect();

        if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
        ) {
            modal.close();
        }
    }
});
