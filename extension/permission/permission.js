const msg = document.getElementById("msg");

navigator.mediaDevices.getUserMedia({ audio: true })
  .then((stream) => {
    stream.getTracks().forEach((t) => t.stop()); // we only needed the permission
    msg.textContent = "✅ Microphone allowed. You can close this tab and use 🎤 Speak.";
  })
  .catch((e) => {
    msg.textContent = "❌ " + e.name + ": access was denied. Click the lock icon in the address bar, "
      + "set Microphone to Allow, then reload this page.";
  });