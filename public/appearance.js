
(() => {
  "use strict";

  const themes = {
    midnight: [
      "#09090b", "#141416", "#222225",
      "#343438", "#f4f4f5", "#929299"
    ],
    amoled: [
      "#000000", "#080808", "#141414",
      "#292929", "#ffffff", "#999999"
    ],
    graphite: [
      "#202124", "#292a2d", "#35363a",
      "#494a50", "#eeeeee", "#aaaaaa"
    ],
    nebula: [
      "#100b20", "#1d1530", "#302344",
      "#4b3867", "#f2ebff", "#b0a0ce"
    ],
    crimson: [
      "#0c0808", "#190d0d", "#2b1414",
      "#522626", "#fff1f1", "#b58a8a"
    ],
    light: [
      "#f2f3f5", "#ffffff", "#e4e5e8",
      "#ccccd0", "#171717", "#666666"
    ]
  };

  const defaults = {
    theme: "midnight",
    accent: "#ffffff",
    wallpaper: "",
    animations: true,
    shortcuts: [
      { name: "Google", url: "https://google.com" },
      { name: "YouTube", url: "https://youtube.com" },
      { name: "GitHub", url: "https://github.com" }
    ]
  };

  let settings = { ...defaults };

  try {
    settings = {
      ...defaults,
      ...JSON.parse(localStorage.getItem(
        "orbit-appearance"
      ) || "{}")
    };
  } catch (error) {
    console.warn("Settings unavailable", error);
  }

  function save() {
    try {
      localStorage.setItem(
        "orbit-appearance",
        JSON.stringify(settings)
      );
    } catch (error) {
      alert("Unable to save settings. Try a smaller image.");
    }
  }

  function applyTheme() {
    const colors =
      themes[settings.theme] || themes.midnight;

    const names = [
      "bg", "panel", "surface",
      "border", "text", "muted"
    ];

    names.forEach((name, index) => {
      document.documentElement.style.setProperty(
        "--orbit-" + name, colors[index]
      );
    });

    document.documentElement.style.setProperty(
      "--orbit-accent", settings.accent
    );

    document.documentElement.style.setProperty(
      "--orbit-wallpaper",
      settings.wallpaper
        ? `url(${JSON.stringify(settings.wallpaper)})`
        : "none"
    );

    document.body.classList.toggle(
      "orbit-no-animation", !settings.animations
    );
  }

  function start() {
    const address =
      document.getElementById("orbit-address");

    const go =
      document.getElementById("orbit-go");

    const newTab =
      document.getElementById("orbit-new");

    if (!address || !go || !newTab) {
      console.warn("Orbit controls not found");
      return;
    }

    const controls = document.createElement("div");
    controls.id = "orbit-appearance-controls";

    controls.innerHTML = `
      <button class="orbit-control" id="orbit-home-btn"
        title="Homepage">⌂</button>
      <button class="orbit-control" id="orbit-fullscreen"
        title="Fullscreen">⛶</button>
      <button class="orbit-control" id="orbit-settings-btn"
        title="Appearance settings">⚙</button>
    `;

    go.insertAdjacentElement("afterend", controls);

    const home = document.createElement("section");
    home.id = "orbit-home";

    home.innerHTML = `
      <svg class="orbit-planet" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="28"
          stroke="currentColor" stroke-width="2"
          fill="none"/>
        <ellipse cx="50" cy="50" rx="46" ry="14"
          transform="rotate(-35 50 50)"
          stroke="currentColor" stroke-width="2"
          fill="none"/>
      </svg>

      <div class="orbit-brand">ORBIT</div>
      <div class="orbit-subtitle">
        YOUR SPACE ON THE WEB
      </div>

      <input id="orbit-home-search"
        placeholder="Search or enter a URL"
        autocomplete="off"/>

      <div id="orbit-shortcuts"></div>

      <button class="orbit-control"
        id="orbit-return"
        style="margin-top:24px">
        Return to current tab
      </button>
    `;

    document.body.appendChild(home);

    const panel = document.createElement("section");
    panel.id = "orbit-settings";
    panel.hidden = true;

    panel.innerHTML = `
      <h2>Appearance</h2>

      <label for="orbit-theme-select">Theme</label>
      <select id="orbit-theme-select">
        <option value="midnight">Midnight</option>
        <option value="amoled">AMOLED Black</option>
        <option value="graphite">Graphite</option>
        <option value="nebula">Nebula</option>
        <option value="crimson">Crimson</option>
        <option value="light">Light</option>
      </select>

      <label for="orbit-accent-select">Accent color</label>
      <input type="color" id="orbit-accent-select"/>

      <label for="orbit-wallpaper-url">Background URL</label>
      <input id="orbit-wallpaper-url"
        placeholder="https://example.com/image.jpg"/>

      <button class="orbit-control" id="orbit-apply-bg">
        Apply background
      </button>

      <label for="orbit-upload-bg">Upload background</label>
      <input type="file" id="orbit-upload-bg"
        accept="image/*"/>

      <button class="orbit-control" id="orbit-remove-bg">
        Remove background
      </button>

      <label for="orbit-animation-select">Animations</label>
      <select id="orbit-animation-select">
        <option value="on">Enabled</option>
        <option value="off">Disabled</option>
      </select>

      <label>Website shortcuts</label>
      <div id="orbit-shortcut-settings"></div>

      <button class="orbit-control" id="orbit-add-shortcut">
        + Add shortcut
      </button>

      <hr style="opacity:.15;margin:20px 0"/>

      <button class="orbit-control" id="orbit-reset-theme">
        Reset settings
      </button>

      <button class="orbit-control" id="orbit-close-settings">
        Done
      </button>
    `;

    document.body.appendChild(panel);

    const $ = id => document.getElementById(id);

    function openWebsite(url) {
      home.hidden = true;
      panel.hidden = true;
      address.value = url;
      go.click();
    }

    function renderShortcuts() {
      const container = $("orbit-shortcuts");
      const editor = $("orbit-shortcut-settings");

      container.replaceChildren();
      editor.replaceChildren();

      settings.shortcuts.forEach((shortcut, index) => {
        const button = document.createElement("button");
        button.className = "orbit-shortcut";

        const icon = document.createElement("span");
        icon.className = "orbit-shortcut-icon";
        icon.textContent =
          shortcut.name.charAt(0).toUpperCase();

        const name = document.createElement("span");
        name.textContent = shortcut.name;

        button.append(icon, name);
        button.onclick = () => openWebsite(shortcut.url);

        container.appendChild(button);

        const remove = document.createElement("button");
        remove.className = "orbit-control";
        remove.textContent = shortcut.name + " ×";

        remove.onclick = () => {
          settings.shortcuts.splice(index, 1);
          save();
          renderShortcuts();
        };

        editor.appendChild(remove);
      });

      const add = document.createElement("button");
      add.className = "orbit-shortcut";
      add.innerHTML = `
        <span class="orbit-shortcut-icon">+</span>
        <span>Add</span>
      `;
      add.onclick = addShortcut;
      container.appendChild(add);
    }

    function addShortcut() {
      const name = prompt("Shortcut name:");
      if (!name || !name.trim()) return;

      let url = prompt("Website URL:");
      if (!url || !url.trim()) return;

      if (!/^https?:\/\//i.test(url)) {
        url = "https://" + url;
      }

      try {
        url = new URL(url).href;
      } catch {
        alert("Invalid website URL.");
        return;
      }

      settings.shortcuts.push({
        name: name.trim(),
        url
      });

      save();
      renderShortcuts();
    }

    $("orbit-home-btn").onclick = () => {
      home.hidden = !home.hidden;
    };

    $("orbit-return").onclick = () => {
      home.hidden = true;
    };

    $("orbit-settings-btn").onclick = () => {
      panel.hidden = !panel.hidden;
    };

    $("orbit-close-settings").onclick = () => {
      panel.hidden = true;
    };

    $("orbit-home-search").addEventListener(
      "keydown", event => {
        if (event.key === "Enter") {
          event.preventDefault();
          const value = event.target.value.trim();
          if (value) openWebsite(value);
        }
      }
    );

    go.addEventListener("click", () => {
      if (address.value.trim()) home.hidden = true;
    });

    address.addEventListener("keydown", event => {
      if (event.key === "Enter" && address.value.trim()) {
        home.hidden = true;
      }
    });

    newTab.addEventListener("click", () => {
      home.hidden = false;
      $("orbit-home-search").value = "";
    });

    document.addEventListener("click", event => {
      if (event.target.closest(".orbit-tab")) {
        home.hidden = true;
      }
    });

    $("orbit-fullscreen").onclick = async () => {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        } else if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        } else {
          alert("Fullscreen is unavailable on this browser.");
        }
      } catch {
        alert("Fullscreen could not be activated.");
      }
    };

    $("orbit-theme-select").value = settings.theme;
    $("orbit-accent-select").value = settings.accent;

    $("orbit-animation-select").value =
      settings.animations ? "on" : "off";

    $("orbit-theme-select").onchange = event => {
      settings.theme = event.target.value;
      applyTheme();
      save();
    };

    $("orbit-accent-select").oninput = event => {
      settings.accent = event.target.value;
      applyTheme();
      save();
    };

    $("orbit-animation-select").onchange = event => {
      settings.animations = event.target.value === "on";
      applyTheme();
      save();
    };

    $("orbit-apply-bg").onclick = () => {
      const value = $("orbit-wallpaper-url").value.trim();

      try {
        const url = new URL(value);

        if (!["https:", "http:"].includes(url.protocol)) {
          throw new Error("Invalid protocol");
        }

        settings.wallpaper = url.href;
        applyTheme();
        save();
      } catch {
        alert("Enter a valid image URL.");
      }
    };

    $("orbit-upload-bg").onchange = event => {
      const file = event.target.files[0];
      if (!file) return;

      if (file.size > 2 * 1024 * 1024) {
        alert("Please choose an image smaller than 2 MB.");
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        settings.wallpaper = reader.result;
        applyTheme();
        save();
      };

      reader.readAsDataURL(file);
    };

    $("orbit-remove-bg").onclick = () => {
      settings.wallpaper = "";
      $("orbit-wallpaper-url").value = "";
      applyTheme();
      save();
    };

    $("orbit-add-shortcut").onclick = addShortcut;

    $("orbit-reset-theme").onclick = () => {
      if (confirm("Reset all appearance settings?")) {
        localStorage.removeItem("orbit-appearance");
        location.reload();
      }
    };

    applyTheme();
    renderShortcuts();

    home.hidden = Boolean(address.value.trim());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
