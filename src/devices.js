export async function getCaptureDevices() {
  // enum firstt w/o open (surface issues on Linux with IPU6 devices)
  let allDevices = await navigator.mediaDevices.enumerateDevices();
  let videoInputs = allDevices.filter(
    (d) => d.kind === 'videoinput' && !d.label.toLowerCase().includes('ipu6')
  );

  if (videoInputs.length === 0 || !videoInputs[0].label) {
    try {
      const targetConstraint =
        videoInputs[0]?.deviceId ? { deviceId: { exact: videoInputs[0].deviceId } } : true;
      const vidStream = await navigator.mediaDevices.getUserMedia({ video: targetConstraint });
      vidStream.getTracks().forEach((track) => track.stop());
    } catch (err) {
      console.warn('Video permission unlock warning:', err);
    }

    // Re-enumerate now that labels are unlocked
    allDevices = await navigator.mediaDevices.enumerateDevices();
    videoInputs = allDevices.filter(
      (d) => d.kind === 'videoinput' && !d.label.toLowerCase().includes('ipu6')
    );
  }

  const audioInputs = allDevices.filter((d) => d.kind === 'audioinput');

  return videoInputs.map((video, index) => {
    const matchingAudio = audioInputs.find(
      (audio) => audio.groupId && audio.groupId === video.groupId
    );

    return {
      videoDeviceId: video.deviceId,
      audioDeviceId: matchingAudio ? matchingAudio.deviceId : null,
      label: video.label || `Capture Card ${index + 1}`,
    };
  });
}