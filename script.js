// === Modelo lógico do cubo 3x3 ===
// Faces: U, D, F, B, L, R
const faces = {
  U: Array(9).fill('white'),
  D: Array(9).fill('yellow'),
  F: Array(9).fill('green'),
  B: Array(9).fill('blue'),
  L: Array(9).fill('orange'),
  R: Array(9).fill('red')
};

// === Cria os 9 quadradinhos (stickers) de cada face ===
const faceOrder = ['U', 'L', 'F', 'R', 'B', 'D'];
faceOrder.forEach(faceId => {
  const faceEl = document.getElementById(faceId);
  faceEl.style.display = 'grid';
  faceEl.style.gridTemplateColumns = 'repeat(3, 1fr)';
  faceEl.style.gridTemplateRows = 'repeat(3, 1fr)';
  faceEl.style.gap = '2px';
  for (let i = 0; i < 9; i++) {
    const s = document.createElement('div');
    s.className = 'sticker';
    s.dataset.face = faceId;
    s.dataset.idx = i;
    s.style.borderRadius = '4px';
    s.style.cursor = 'pointer';
    faceEl.appendChild(s);
  }
});


function rotateFaceCW(face) {
  return [
    face[6], face[3], face[0],
    face[7], face[4], face[1],
    face[8], face[5], face[2]
  ];
}
function rotateFaceCCW(face) {
  return [
    face[2], face[5], face[8],
    face[1], face[4], face[7],
    face[0], face[3], face[6]
  ];
}

// === Renderização visual ===
function render() {
  faceOrder.forEach(id => {
    const faceEl = document.getElementById(id);
    const stickers = faceEl.querySelectorAll('.sticker');
    stickers.forEach((el, i) => el.style.background = faces[id][i]);
  });
}

// === Manipulação de rotação ===
function rotate(faceId, clockwise = true) {
  const f = faces;
  const temp = {};

  // Rotaciona a própria face
  f[faceId] = clockwise ? rotateFaceCW(f[faceId]) : rotateFaceCCW(f[faceId]);

  // Define os mapeamentos das bordas entre faces
  const map = {
    U: [['B', [2,1,0]], ['R', [2,1,0]], ['F', [2,1,0]], ['L', [2,1,0]]],
    D: [['F', [6,7,8]], ['R', [6,7,8]], ['B', [6,7,8]], ['L', [6,7,8]]],
    F: [['U', [6,7,8]], ['R', [0,3,6]], ['D', [2,1,0]], ['L', [8,5,2]]],
    B: [['U', [2,1,0]], ['L', [0,3,6]], ['D', [6,7,8]], ['R', [8,5,2]]],
    L: [['U', [0,3,6]], ['F', [0,3,6]], ['D', [0,3,6]], ['B', [8,5,2]]],
    R: [['U', [8,5,2]], ['B', [0,3,6]], ['D', [8,5,2]], ['F', [8,5,2]]],
  };

  const seq = map[faceId];
  for (let i = 0; i < 4; i++) {
    const [face, idxs] = seq[i];
    temp[i] = idxs.map(n => f[face][n]);
  }

  for (let i = 0; i < 4; i++) {
    const from = clockwise ? (i + 3) % 4 : (i + 1) % 4;
    const [face, idxs] = seq[i];
    idxs.forEach((n, j) => f[face][n] = temp[from][j]);
  }

  animateFace(faceId, clockwise);
  setTimeout(render, 300);
}


// === Animação suave ===
function animateFace(faceId, clockwise) {
  const el = document.getElementById(faceId);
  const deg = clockwise ? 90 : -90;
  el.animate([
    { transform: `${el.style.transform}`, filter: 'brightness(1)' },
    { transform: `${el.style.transform} rotateZ(${deg}deg)`, filter: 'brightness(1.1)' },
    { transform: `${el.style.transform}`, filter: 'brightness(1)' }
  ], { duration: 300, easing: 'ease-in-out' });
}

// === Eventos ===
const scene = document.getElementById('scene');
let rotX = -25, rotY = -25, dragging = false, lastX = 0, lastY = 0;

function updateScene() {
  scene.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
}
updateScene();

scene.addEventListener('pointerdown', e => {
  dragging = true;
  scene.setPointerCapture(e.pointerId);
  lastX = e.clientX;
  lastY = e.clientY;
});
scene.addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;
  rotY += dx * 0.3;
  rotX -= dy * 0.3;
  rotX = Math.max(-85, Math.min(85, rotX));
  updateScene();
});
scene.addEventListener('pointerup', e => {
  if (!startDrag) return;
  const dx = e.clientX - startDrag.x;
  const dy = e.clientY - startDrag.y;
  if (Math.abs(dx) > Math.abs(dy)) {
    // movimento horizontal -> girar camada horizontal
  } else {
    // movimento vertical -> girar camada vertical
  }
  startDrag = null;
});
scene.addEventListener('pointercancel', e => { dragging = false; });

// Clique na face
document.querySelectorAll('.sticker').forEach(s => {
  s.addEventListener('click', e => {
    const face = e.target.dataset.face;
    rotate(face, true);
  });
});

// Reset e embaralhar
document.getElementById('reset').addEventListener('click', () => {
  faces.U.fill('white');
  faces.D.fill('yellow');
  faces.F.fill('green');
  faces.B.fill('blue');
  faces.L.fill('orange');
  faces.R.fill('red');
  render();
});
document.getElementById('scramble').addEventListener('click', () => {
  const keys = Object.keys(faces);
  for (let i = 0; i < 30; i++) {
    const f = keys[Math.floor(Math.random() * keys.length)];
    rotate(f, Math.random() > 0.5);
  }
});

// Teclas de rotação do cubo
window.addEventListener("keydown", e => {
  switch (e.key) {
    case "a": rotateLayer("x", -1, true); break; // esquerda
    case "s": rotateLayer("x", 0, true); break;  // meio vertical
    case "d": rotateLayer("x", 1, true); break;  // direita

    case "q": rotateLayer("y", 1, true); break;  // cima
    case "w": rotateLayer("y", 0, true); break;  // meio horizontal
    case "e": rotateLayer("y", -1, true); break; // baixo

    case "z": rotateLayer("z", 1, true); break;  // frente
    case "x": rotateLayer("z", 0, true); break;  // meio
    case "c": rotateLayer("z", -1, true); break; // trás
  }
});

// Inicial
render();
