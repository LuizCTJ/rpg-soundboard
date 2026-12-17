const divBackground = document.getElementById('sb-backgrounds')
const divEffects = document.getElementById('sb-effects')

const fileInputElBackground = document.getElementById('sb-file-input-background')
const fileInputElEffects = document.getElementById('sb-file-input-effects')

const backgroundAudios = {}
const backgroundPlayingRef = { ref: null, id: null }

const soundEffectsAudios = {}

fileInputElBackground.addEventListener("change", (e) => loadAudios(e, backgroundAudios, divBackground, 'background'));
fileInputElEffects.addEventListener("change", (e) => loadAudios(e, soundEffectsAudios, divEffects, 'effects'));

function loadAudios({ target: { files } }, storage, div, type) {
    for (fileItem of files) {
        Object.assign(storage, { [fileItem.name]: createAudio(fileItem, type === 'background') })
        div.appendChild(createButton(fileItem.name, type))
    }
}

function createAudio(file, loop = false) {
    const a = new Audio(URL.createObjectURL(file))
    a.loop = loop

    a.onplay = (() => {
        document.getElementById(file.name).setAttribute("playing", true)
    })

    a.onended = (() => {
        document.getElementById(file.name).setAttribute("playing", false)
    })

    a.onpause = (() => {
        document.getElementById(file.name).setAttribute("playing", false)
    })

    return a
}

function createButton(audioId, soundType) {
    const e = document.createElement("button")
    const btnFunction = soundType === 'background' ? BackgroundButtonOnClick : EffectsButtonOnClick

    e.textContent = audioId
    e.id = audioId
    e.className = 'sb-btn'
    e.setAttribute('playing', false)

    e.addEventListener("click", () => btnFunction(e, audioId))

    return e
}


function BackgroundButtonOnClick(self, audioId) {
    const audioRef = backgroundAudios[audioId]

    if (document.getElementById(audioId).getAttribute("playing") === 'ending') return

    if (audioRef.paused && !backgroundPlayingRef.id) {
        setBackgroundPlayingRef(audioId, audioRef)

        audioRef.play()
        fadeInAudio(audioRef)
    }
    else if (audioRef.paused && backgroundPlayingRef.id) {
        const oldAudio = {...backgroundPlayingRef}

        setBackgroundPlayingRef(audioId, audioRef)
        audioRef.play()
        fadeInAudio(audioRef)

        setButtonPlayingAtt(document.getElementById(oldAudio.id), 'ending')
        
        fadeOutAudio(oldAudio.ref, () => {
            pauseAudio(oldAudio.ref)
        })
    }
    else {
        setButtonPlayingAtt(findBackgroundButtonPlaying(), 'ending')

        fadeOutAudio(audioRef, () => {
            pauseAudio(audioRef)
            clearBackgroundPlayingRef()
        })
    }
}

function EffectsButtonOnClick(self, audioId) {
    const audioRef = soundEffectsAudios[audioId]

    if (!audioRef.paused) {
        pauseAudio(audioRef)
    }
    else {
        audioRef.play()
    }

    self.setAttribute('playing', !audioRef.paused)
}

function pauseAudio(audioRef, reset = true) {
    audioRef.pause()
    if (reset) audioRef.currentTime = 0
}

function findBackgroundButtonPlaying() {
    return document.getElementById(backgroundPlayingRef.id)
}

function setButtonPlayingAtt(el, value) {
    console.log(el, value)
    el.setAttribute('playing', value)
}

function setBackgroundPlayingRef(audioId, audioRef) {
    backgroundPlayingRef.id = audioId
    backgroundPlayingRef.ref = audioRef
}

function clearBackgroundPlayingRef() {
    backgroundPlayingRef.id = null
    backgroundPlayingRef.ref = null
}

function fadeAudio(onProgress, onEnd) {
    const startTime = performance.now()
    const duration = 2000

    function updateFadeAudio() {
        const timeElapsed = performance.now() - startTime
        const percentage = (timeElapsed * 100) / duration

        onProgress(percentage)

        if (percentage >= 100) {
            if (onEnd) onEnd()
            return
        }

        requestAnimationFrame(updateFadeAudio)

    }

    requestAnimationFrame(updateFadeAudio)
}

function fadeOutAudio(audioRef, onEnd) {
    fadeAudio((p) => {
        audioRef.volume = Math.max(0, Math.min(1.0, 1 - (p / 100)))
    }, onEnd)
}

function fadeInAudio(audioRef) {
    fadeAudio((p) => {
        audioRef.volume = Math.max(0, Math.min(1, p / 100))
    })
}