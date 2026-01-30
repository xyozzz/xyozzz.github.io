const canvas = document.getElementById("screen");
const ctx = canvas.getContext("2d");
const imageData = ctx.createImageData(256, 240);

/* Audio */
const audio = new jsnes.Audio();
audio.start();

const nes = new jsnes.NES({
  onFrame(frameBuffer) {
    for (let i = 0; i < frameBuffer.length; i++) {
      const color = frameBuffer[i];
      imageData.data[i * 4 + 0] = (color >> 16) & 0xff;
      imageData.data[i * 4 + 1] = (color >> 8) & 0xff;
      imageData.data[i * 4 + 2] = color & 0xff;
      imageData.data[i * 4 + 3] = 0xff;
    }
    ctx.putImageData(imageData, 0, 0);
  },
  onAudioSample(l, r) {
    audio.writeSample(l, r);
  }
});

fetch('xyozzz.nes')
  .then(res => res.arrayBuffer())
  .then(buf => nes.loadROM(new Uint8Array(buf)));



/* Keyboard mapping */
const keyMap = {
  KeyW: jsnes.Controller.BUTTON_UP,
  KeyS: jsnes.Controller.BUTTON_DOWN,
  KeyA: jsnes.Controller.BUTTON_LEFT,
  KeyD: jsnes.Controller.BUTTON_RIGHT,
  Space: jsnes.Controller.BUTTON_A,
  ShiftLeft: jsnes.Controller.BUTTON_B,
  Enter: jsnes.Controller.BUTTON_START,
  Backspace: jsnes.Controller.BUTTON_SELECT
};

document.addEventListener("keydown", e => {
  if (keyMap[e.code] !== undefined) {
    nes.buttonDown(1, keyMap[e.code]);
    e.preventDefault();
  }
});

document.addEventListener("keyup", e => {
  if (keyMap[e.code] !== undefined) {
    nes.buttonUp(1, keyMap[e.code]);
    e.preventDefault();
  }
});

/* ROM upload */
document.getElementById("romInput").addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const arrayBuffer = reader.result;
    const romData = new Uint8Array(arrayBuffer);
    nes.loadROM(romData);
  };
  reader.readAsArrayBuffer(file);
});

/* Main loop */
function run() {
  function frame() {
    nes.frame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

run();