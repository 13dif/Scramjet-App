
"use strict";

const { ScramjetController } = $scramjetLoadController();

const scramjet = new ScramjetController({
  files: {
    wasm: "/scram/scramjet.wasm.wasm",
    all: "/scram/scramjet.all.js",
    sync: "/scram/scramjet.sync.js",
  },
});

scramjet.init();

const connection = new BareMux.BareMuxConnection(
  "/baremux/worker.js"
);

const tabsBar = document.getElementById("orbit-tabs");
const pages = document.getElementById("orbit-pages");
const address = document.getElementById("orbit-address");

const tabs = new Map();
let activeTab = null;
let nextId = 0;
let initialization;

function initialize() {
  if (!initialization) {
    initialization = (async () => {
      await registerSW();

      const protocol =
        location.protocol === "https:" ? "wss:" : "ws:";

      const wispUrl =
        protocol + "//" + location.host + "/wisp/";

      if (
        (await connection.getTransport()) !==
        "/libcurl/index.mjs"
      ) {
        await connection.setTransport(
          "/libcurl/index.mjs",
          [{ websocket: wispUrl }]
        );
      }
    })().catch((err) => {
      initialization = null;
      throw err;
    });
  }

  return initialization;
}

function renderTabs() {
  tabsBar.replaceChildren();

  for (const [id, tab] of tabs) {
    const element = document.createElement("div");

    element.className =
      "orbit-tab" + (id === activeTab ? " active" : "");

    const title = document.createElement("button");
    title.className = "orbit-tab-title";
    title.textContent = tab.title;
    title.onclick = () => switchTab(id);

    const close = document.createElement("button");
    close.textContent = "×";
    close.onclick = () => closeTab(id);

    element.append(title, close);
    tabsBar.appendChild(element);
  }
}

function switchTab(id) {
  if (!tabs.has(id)) return;

  activeTab = id;

  for (const [tabId, tab] of tabs) {
    tab.frame.frame.hidden = tabId !== id;
  }

  address.value = tabs.get(id).url;
  renderTabs();
}

function createTab(url = "") {
  const id = ++nextId;
  const frame = scramjet.createFrame();

  frame.frame.className = "orbit-frame";
  frame.frame.setAttribute(
  "sandbox",
  "allow-scripts allow-same-origin allow-forms " +
  "allow-downloads allow-presentation"
);

  const tab = {
    frame,
    title: "New tab",
    url: "",
  };

  tabs.set(id, tab);
  
frame.addEventListener("urlchange", (event) => {
  try {
    const url = new URL(event.url);

    tab.url = url.href;
    tab.title = url.hostname;

    if (activeTab === id) {
      address.value = url.href;
    }

    renderTabs();
  } catch (error) {
    console.warn("URL update failed:", error);
  }
});

  pages.appendChild(frame.frame);

  switchTab(id);

  if (url) {
    navigate(url, id);
  } else {
    address.focus();
  }

  return id;
}

function closeTab(id) {
  const tab = tabs.get(id);
  if (!tab) return;

  tab.frame.frame.remove();
  tabs.delete(id);

  if (tabs.size === 0) {
    createTab();
  } else if (activeTab === id) {
    switchTab(Array.from(tabs.keys()).at(-1));
  } else {
    renderTabs();
  }
}

async function navigate(input, id = activeTab) {
  if (!input.trim()) return;

  const tab = tabs.get(id);
  if (!tab) return;

  try {
    await initialize();

    if (!tabs.has(id)) return;

    const url = search(
      input,
      "https://www.google.com/search?q=%s"
    );

    tab.url = url;
    tab.title = new URL(url).hostname;

    tab.frame.go(url);

    if (activeTab === id) {
      address.value = url;
    }

    renderTabs();
  } catch (err) {
    alert("Navigation failed: " + err.message);
  }
}

document.getElementById("orbit-new").onclick = () => {
  createTab();
};

document.getElementById("orbit-go").onclick = () => {
  navigate(address.value);
};

address.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    navigate(address.value);
    address.blur();
  }
});

document.getElementById("orbit-back").onclick = () => {
  const tab = tabs.get(activeTab);
  try {
    tab.frame.frame.contentWindow.history.back();
  } catch (err) {
    console.warn(err);
  }
};

document.getElementById("orbit-forward").onclick = () => {
  const tab = tabs.get(activeTab);
  try {
    tab.frame.frame.contentWindow.history.forward();
  } catch (err) {
    console.warn(err);
  }
};

document.getElementById("orbit-refresh").onclick = () => {
  const tab = tabs.get(activeTab);
  try {
    tab.frame.frame.contentWindow.location.reload();
  } catch (err) {
    if (tab.url) navigate(tab.url);
  }
};

document.getElementById("sj-form")
  ?.addEventListener("submit", (event) => {
    event.preventDefault();
    navigate(document.getElementById("sj-address").value);
  });

createTab();
