import { insertTile, removeTile } from './tree.js';
import { getCaptureDevices } from './devices.js';
import { createCameraTile } from './tile.js';

const invoke = window.__TAURI__.core.invoke;
//const appWindow = () => window.__TAURI__?.window?.getCurrentWindow();


//app state
let rootTile = null;
let focusedId = null;
const activeTiles = new Map();

//DOM refs
const hamburgerBtn = document.getElementById('hamburger-btn');
const dropdownMenu = document.getElementById('dropdown-menu');
const refreshBtn = document.getElementById('refresh-btn');
const deviceListEl = document.getElementById('device-list');
const workspaceEl = document.getElementById('workspace');

//window controls
document.getElementById('min-btn').addEventListener('click', () => {
  invoke?.('plugin:window|minimize');
});

document.getElementById('max-btn').addEventListener('click', () => {
  invoke?.('plugin:window|toggle_maximize');
});

document.getElementById('close-btn').addEventListener('click', () => {
  invoke?.('plugin:window|close');
});

//hamburger menu toggle
hamburgerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdownMenu.classList.toggle('hidden');
});

document.addEventListener('click', (e) => {
  if (!dropdownMenu.contains(e.target)) {
    dropdownMenu.classList.add('hidden');
  }
});

// focus + close handler
function setFocus(id) {
  focusedId = id;
  activeTiles.forEach((tile, tileId) => {
    tile.element.classList.toggle('focused', tileId === focusedId);
  });
}

function handleCloseTile(id) {
  const instance = activeTiles.get(id);
  if (instance) {
    instance.cleanup();
    activeTiles.delete(id);
  }

  rootTile = removeTile(rootTile, id);
  if (focusedId === id) {
    const nextKey = activeTiles.keys().next().value ?? null;
    setFocus(nextKey);
  }

  renderWorkspace();
}

function handleAddDevice(device) {
  const newId = 'tile-${crypto.randomUUID()}';
  const instance = createCameraTile(newId, device, setFocus, handleCloseTile);
  activeTiles.set(newId, instance);

  rootTile = insertTile(rootTile, focusedId, {
    type: 'leaf',
    id: newId,
    device,
  });

  setFocus(newId);
  renderWorkspace();
  dropdownMenu.classList.add('hidden');

}

// recursive DOM tree builder
function buildTreeDOM(node) {
  if (node.type === 'leaf') {
    const tile = activeTiles.get(node.id);
    tile.element.classList.toggle('focused', node.id === focusedId);
    return tile.element;
  }

  const splitContainer = document.createElement('div');
  splitContainer.className = 'split-container';
  splitContainer.style.flexDirection = node.direction === node.direction;

  const firstPane = document.createElement('div');
  firstPane.className = 'split-pane';
  firstPane.appendChild(buildTreeDOM(node.first));

  const secondPane = document.createElement('div');
  secondPane.className = 'split-pane';
  secondPane.appendChild(buildTreeDOM(node.second));

  splitContainer.appendChild(firstPane);
  splitContainer.appendChild(secondPane);

  return splitContainer;
}

function renderWorkspace() {
  workspaceEl.innerHTML = '';

  if (!rootTile) {
    workspaceEl.innerHTML = '<div class="empty-state">Click <strong>☰</strong> at the top left to add a capture card.</div>';
    return;
  }

  workspaceEl.appendChild(buildTreeDOM(rootTile));
}

//capcard enum
async function populateDevices() {
  deviceListEl.innerHTML = '<div class="dropdown-empty">Scanning...</div>';
  try {
    const devices = await getCaptureDevices();
    deviceListEl.innerHTML = '';

    if (devices.length === 0) {
      deviceListEl.innerHTML = '<div class="dropdown-empty">No capture cards found</div>';
      return;
    }

    devices.forEach((device) => {
      const btn = document.createElement('button');
      btn.className = 'dropdown-item';
      btn.textContent = `+ ${device.label}`;
      btn.addEventListener('click', () => handleAddDevice(device));
      deviceListEl.appendChild(btn);
    });
  } catch (err) {
    deviceListEl.innerHTML = `<div class="dropdown-empty">${err.message || 'Camera access denied'}</div>`;
    console.error('Device scan failed:', err);
  }
}

refreshBtn.addEventListener('click', populateDevices);
navigator.mediaDevices.addEventListener('devicechange', populateDevices);

//initial scan
populateDevices();
