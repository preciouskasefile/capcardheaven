export function createCameraTile(id, device, onFocus, onClose) {
    const container = document.createElement('div');
    container.className = 'camera-tile';
    container.dataset.tileId = id;
    container.addEventListener('click', () => onFocus(id));

    const video = document.createElement('video');
    video.autoplay = true;
    video.playsInline = true;
    video.muted = true; //vid stays muted; <audio> plays the cap card audio
    container.appendChild(video);

    let audio = null;
    let isMuted = false;

    if (device.audioDeviceId) {
        audio = document.createElement('audio');
        audio.autoplay = true;
        container.appendChild(audio);
    }

    //hover overlay header
    const overlay = document.createElement('div');
    overlay.className = 'tile-overlay';

    const title = document.createElement('span');
    title.className = 'tile-title';
    title.textContent = device.label;
    overlay.appendChild(title);

    const actions = document.createElement('div');
    actions.className = 'tile-actions';

    if (audio) {
        const muteBtn = document.createElement('button');
        muteBtn.textContent = 'Mute';
        muteBtn.title = 'Mute / Unmute Audio';
        muteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            isMuted = !isMuted;
            audio.muted = isMuted;
            muteBtn.textContent = isMuted ? 'Unmute' : 'Mute';
        });
        actions.appendChild(muteBtn);
    }

    const closeBtn = document.createElement('button');
    closeBtn.textContent = 'x';
    closeBtn.title = 'Close Tile';
    closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        onClose(id);
    });
    actions.appendChild(closeBtn);

    overlay.appendChild(actions);
    container.appendChild(overlay);

    //start hardware capture stream
    let videoStream = null;
    let audioStream = null;

    (async () => {
        try {
            videoStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    deviceId: { exact: device.videoDeviceId },
                    width: { ideal: 1920 },
                    height: { ideal: 1080 },
                    frameRate: { ideal: 60 },
                },
                audio: false,
            });
            video.srcObject = videoStream;

            if (device.audioDeviceId && audio) {
                audioStream = await navigator.mediaDevices.getUserMedia({
                    video: false,
                    audio: {
                        deviceId: { exact: device.audioDeviceId },
                        echoCancellation: false,
                        noiseSuppression: false,
                        autoGainControl: false,
                    },
                });
                audio.srcObject = audioStream;
            }

                
            
        } catch (err) {
            console.error('Error opening ${device.label}:', err);
        }
    })();

    const cleanup = () => {
        if (videoStream) videoStream.getTracks().forEach((t) => t.stop());
        if (audioStream) audioStream.getTracks().forEach((t) => t.stop());
        video.srcObject = null;
        if (audio) audio.srcObject = null;
    }

    return { element: container, cleanup };
}