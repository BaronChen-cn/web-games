(() => {
  // cosmos/world.ts
  function rng(seed) {
    return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  }
  var sizes = [4, 8, 13, 23, 40];
  var limit = (v, l, h) => Math.max(l, Math.min(h, v));
  var World = class {
    x = 504;
    z = 504;
    vx = 0;
    vz = 0;
    radius = 7;
    time;
    elapsed = 0;
    count = 0;
    score = 0;
    chain = 0;
    best = 0;
    last = -10;
    dash = 0;
    cool = 0;
    inventory = [0, 0, 0];
    power = Array(8).fill(0);
    choices = [];
    rank = 0;
    objects = [];
    draws;
    goal;
    night;
    level;
    seed;
    daily;
    constructor(level2, seed, daily2 = false) {
      this.level = level2;
      this.seed = seed;
      this.daily = daily2;
      const random = rng(seed);
      this.draws = rng(seed + 71);
      this.time = daily2 ? 60 : 180;
      this.goal = daily2 ? 220 : 160 + level2 * 28;
      this.night = level2 > 10;
      for (let a = 0; a < 32; a++)
        for (let b = 0; b < 32; b++) {
          const x = a * 32 + 16 + random() * 10 - 5, z = b * 32 + 16 + random() * 10 - 5;
          const distance = Math.hypot(x - this.x, z - this.z);
          const q = random();
          const k = distance < 62 ? 0 : q < 0.3 ? 0 : q < 0.52 ? 1 : q < 0.7 ? 2 : q < 0.9 ? 3 : 4;
          this.objects.push({ x, z, k, hue: Math.floor(random() * 5), sink: 0 });
        }
      this.objects.push({ x: 506, z: 505, k: 0, hue: 0, sink: 0 });
    }
    get done() {
      return this.time <= 0 || this.count === this.objects.length;
    }
    boost() {
      if (this.cool <= 0) {
        this.dash = 1.25;
        this.cool = 7 - this.power[5];
      }
    }
    choose(i) {
      if (!this.choices.includes(i)) return;
      this.power[i]++;
      if (i === 2) this.time += 10;
      this.choices = [];
    }
    step(dt, dx2, dz2) {
      if (this.choices.length || this.done) return;
      this.time = Math.max(0, this.time - dt);
      this.elapsed += dt;
      this.cool -= dt;
      this.dash -= dt;
      const speed = (82 + this.radius * 0.8 + this.power[1] * 16) * (this.dash > 0 ? 1.85 : 1);
      this.vx += (dx2 * speed - this.vx) * Math.min(1, dt * 12);
      this.vz += (dz2 * speed - this.vz) * Math.min(1, dt * 12);
      this.x = limit(this.x + this.vx * dt, 5, 1019);
      this.z = limit(this.z + this.vz * dt, 5, 1019);
      if (this.elapsed - this.last > 2) this.chain = 0;
      const reach = this.radius + 7 + this.power[0] * 8 + (this.dash > 0 ? 10 : 0);
      for (const o of this.objects) {
        if (o.sink) {
          o.sink = Math.min(1, o.sink + dt * 2.7);
          continue;
        }
        if (Math.abs(o.x - this.x) > reach || Math.abs(o.z - this.z) > reach)
          continue;
        const d = Math.hypot(o.x - this.x, o.z - this.z);
        if (d > reach || sizes[o.k] > this.radius + this.power[3] * 4) continue;
        o.sink = 1e-3;
        this.count++;
        this.chain++;
        this.best = Math.max(this.best, this.chain);
        this.last = this.elapsed;
        this.inventory[o.k < 2 ? 0 : o.k === 2 ? 1 : 2]++;
        this.score += 10 * (o.k + 1) + Math.min(20, this.chain - 1) * (1 + this.power[4]);
        this.radius = Math.min(
          78,
          this.radius + (0.26 + o.k * 0.048) * (1 + this.power[6] * 0.28)
        );
      }
      if (this.count >= [8, 32, 80, 165, 300, 500, 750][this.rank] && !this.done) {
        this.rank++;
        const pool = this.power.map((_, i) => i);
        if (this.power[5] >= 5) pool.splice(5, 1);
        if (this.daily) pool.splice(2, 1);
        while (this.choices.length < 3)
          this.choices.push(
            pool.splice(Math.floor(this.draws() * pool.length), 1)[0]
          );
      }
    }
  };

  // cosmos/render.ts
  var shades = [16746088, 7898607, 16761935, 3785922, 15298214];
  function city(canvas) {
    const T = THREE, renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
    const scene = new T.Scene(), eye = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4e3);
    const sun = new T.DirectionalLight(16774362, 2.15);
    sun.position.set(-5, 10, 4);
    scene.add(sun, new T.HemisphereLight(16777215, 11311326, 1.8));
    const temp = new T.Object3D(), tint = new T.Color();
    const groups = [
      new T.BoxGeometry(),
      new T.IcosahedronGeometry(0.5),
      new T.CylinderGeometry(0.5, 0.5, 1, 48)
    ].map((geom, i) => {
      const mesh = new T.InstancedMesh(
        geom,
        new T.MeshLambertMaterial(),
        i === 0 ? 1e4 : 1600
      );
      mesh.frustumCulled = false;
      scene.add(mesh);
      return mesh;
    });
    function part(x, y, z, w2, h, d, color, shape = 0, tilt = 0) {
      const m = groups[shape];
      temp.position.set(x, y, z);
      temp.scale.set(w2, h, d);
      temp.rotation.z = tilt;
      temp.updateMatrix();
      m.setMatrixAt(m.count, temp.matrix);
      m.setColorAt(m.count++, tint.set(color));
    }
    function model(o, w2) {
      const s = 1 - o.sink, x = o.x * s + w2.x * o.sink, z = o.z * s + w2.z * o.sink, k = o.k, c = shades[o.hue];
      const block = (a, b, d, u, v, l, col, shape = 0) => {
        const r = o.sink * 2;
        part(
          x + (a * Math.cos(r) - b * Math.sin(r)) * s,
          b * s + o.sink * 5,
          z + d * s,
          u * s,
          v * s,
          l * s,
          col,
          shape,
          r
        );
      };
      const span = [6, 14, 17, 24, 26][k];
      if (!o.sink)
        part(
          x + 2,
          0.15,
          z - 1,
          span,
          0.18,
          span * 0.83,
          w2.night ? 2630724 : 5283469,
          2
        );
      if (k === 0) {
        block(0, 3, 0, 6, 6, 6, c, 1);
        block(0, 6, 0, 3, 2, 3, 16775078, 1);
      }
      if (k === 1) {
        block(0, 5, 0, 3, 10, 3, 10050373);
        block(0, 14, 0, 16, 22, 16, w2.night ? 5363145 : 2797430, 1);
        block(-2, 20, 0, 10, 12, 10, 10413661, 1);
      }
      if (k === 2) {
        block(0, 4, 0, 18, 6, 10, c);
        block(0, 8, 0, 10, 5, 9, 2901610);
        block(0, 11, 0, 11, 1, 10, c);
        for (const i of [-6, 6]) block(i, 2, 5, 4, 4, 2, 2303031);
      }
      if (k === 3) {
        block(0, 8, 0, 21, 16, 18, 16771261);
        block(0, 18, 0, 24, 5, 21, c);
        block(4, 22, 0, 5, 5, 6, c);
        block(-4, 5, 9, 5, 10, 1, 7492712);
        block(4, 9, 9, 6, 5, 1, 6929631);
      }
      if (k === 4) {
        block(0, 25, 0, 24, 50, 24, w2.night ? 5525634 : 6847918);
        block(0, 51, 0, 25, 3, 25, c);
        block(3, 55, 0, 10, 6, 12, 13491961);
        for (let j = 7; j < 50; j += 9)
          block(0, j, 12, 18, 4, 1, w2.night ? 16763766 : 13104895);
      }
    }
    return (w2, width2, height2, zoom2, ring) => {
      if (renderer.getContext().isContextLost()) throw Error("WebGL lost");
      const px = Math.min(devicePixelRatio, 1.5);
      if (canvas.width !== Math.floor(width2 * px) || canvas.height !== Math.floor(height2 * px))
        renderer.setSize(width2 * px, height2 * px, false);
      const a = width2 / zoom2 / 2, b = height2 / zoom2 / 2;
      eye.left = -a;
      eye.right = a;
      eye.top = b;
      eye.bottom = -b;
      eye.updateProjectionMatrix();
      eye.position.set(w2.x, 1600, w2.z + 1200);
      eye.lookAt(w2.x, 0, w2.z);
      for (const m of groups) m.count = 0;
      part(512, -4, 512, 1024, 6, 1024, w2.night ? 2236995 : 5731461);
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          const x = 64 + i * 128, z = 64 + j * 128;
          part(x, -0.5, z, 114, 1, 114, w2.night ? 5326969 : 8902310);
          part(x, -0.8, z - 64, 24, 0.2, 1, 16767894);
          part(x - 64, -0.8, z, 1, 0.2, 24, 16767894);
        }
      const r = w2.radius;
      part(w2.x, 0.6, w2.z, r * 2.25, 1, r * 2.25, ring, 2);
      part(w2.x, 1.35, w2.z, r * 2, 0.9, r * 2, 1050925, 2);
      for (const o of w2.objects)
        if (o.sink < 1 && (o.sink || Math.abs(o.x - w2.x) < a + 44 && Math.abs(o.z - w2.z) < b * 1.25 + 90))
          model(o, w2);
      for (const m of groups) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
      renderer.render(scene, eye);
    };
  }

  // cosmos/main.ts
  var en = document.documentElement.lang === "en";
  var t = (a, b) => en ? b : a;
  var $ = (id) => document.getElementById(id);
  var panel = $("panel");
  var hud = $("hud");
  var field = $("field");
  var ctx = field.getContext("2d");
  var day = () => Math.floor(Date.now() / 864e5);
  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem("wg_" + key) || "null") ?? fallback;
    } catch {
      return fallback;
    }
  }
  function save(key, v) {
    try {
      localStorage.setItem("wg_" + key, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  }
  var profile = {
    level: 1,
    stock: [0, 0, 0],
    built: [0, 0, 0],
    skin: 0,
    plays: 0,
    stars: {},
    daily: 0,
    best: 0,
    ...read("cosmos-v1", {})
  };
  var durable = true;
  function persist() {
    durable = save("cosmos-v1", profile);
  }
  var rings = [7207423, 16747980, 16765013, 9043848];
  var params = new URLSearchParams(location.search);
  function event(name, extra = {}) {
    const from = params.get("from");
    window.gtag?.("event", name, {
      game_id: "cosmos",
      site_lang: en ? "en" : "zh",
      portal_lang: ["de", "es", "fr"].includes(from || "") ? from : en ? "en" : "zh",
      level: w?.level,
      mode: w?.daily ? "daily" : "tour",
      ...extra
    });
  }
  var skills = [
    t("\u8D85\u7EA7\u5F15\u529B \xB7 \u5438\u9644\u8303\u56F4 +8", "Magnet \xB7 +8 reach"),
    t("\u75BE\u884C \xB7 \u79FB\u901F +16", "Velocity \xB7 +16 speed"),
    t("\u65F6\u7A7A\u6298\u53E0 \xB7 \u989D\u5916 10 \u79D2", "Time warp \xB7 +10 seconds"),
    t("\u7C89\u788E \xB7 \u63D0\u524D\u541E\u566C\u5927\u7269\u4F53", "Crush \xB7 swallow larger objects"),
    t("\u8FDE\u9501 \xB7 \u63D0\u9AD8\u8FDE\u51FB\u5206\u6570", "Chain \xB7 higher combo scores"),
    t("\u95EA\u73B0 \xB7 \u51B2\u523A\u51B7\u5374 \u22121 \u79D2", "Flash \xB7 dash cooldown \u22121s"),
    t("\u81A8\u80C0 \xB7 \u6210\u957F\u901F\u5EA6 +28%", "Expansion \xB7 grow 28% faster"),
    t("\u661F\u5C18 \xB7 \u7ED3\u7B97\u8D44\u6E90 +50%", "Stardust \xB7 +50% resources")
  ];
  var w;
  var state = "menu";
  var audio;
  var muted = read("mute", true);
  var render = null;
  var width = 0;
  var height = 0;
  var zoom = 1;
  var previous = 0;
  var dx = 0;
  var dz = 0;
  var touch = null;
  var anchor = [0, 0];
  var target = 0;
  var keys = /* @__PURE__ */ new Set();
  var burst = 0;
  var delta = 0;
  var stageMark = 0;
  var thresholds = [8, 13, 23, 40];
  function sound() {
    $("sound").textContent = muted ? "\u266C \xD7" : "\u266C";
    $("sound").setAttribute(
      "aria-label",
      muted ? t("\u5F00\u542F\u97F3\u6548", "Enable sound") : t("\u5173\u95ED\u97F3\u6548", "Mute")
    );
  }
  function pop(f) {
    if (muted || !window.AudioContext) return;
    audio ??= new AudioContext();
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.frequency.value = f;
    osc.frequency.exponentialRampToValueAtTime(
      f * 0.48,
      audio.currentTime + 0.095
    );
    osc.connect(gain);
    gain.connect(audio.destination);
    gain.gain.value = 0.06;
    gain.gain.exponentialRampToValueAtTime(1e-4, audio.currentTime + 0.12);
    osc.start();
    osc.stop(audio.currentTime + 0.13);
  }
  $("sound").onclick = () => {
    muted = !muted;
    save("mute", muted);
    sound();
    pop(500);
  };
  sound();
  $("back").textContent = t("\u2039 \u5408\u96C6", "\u2039 Games");
  $("pause").setAttribute("aria-label", t("\u6682\u505C", "Pause"));
  function stop() {
    keys.clear();
    dx = dz = 0;
    touch = null;
  }
  function node(tag, text = "", parent = card, cls = "") {
    const n = document.createElement(tag);
    n.textContent = text;
    n.className = cls;
    parent.append(n);
    return n;
  }
  var card;
  function dialog(kind, title) {
    state = kind;
    stop();
    panel.hidden = false;
    hud.hidden = true;
    panel.replaceChildren();
    panel.scrollTop = 0;
    card = node("div", "", panel, "card");
    node("h2", title);
    $("pause").disabled = true;
  }
  function btn(text, fn, main = false, parent = card) {
    const b = node(
      "button",
      text,
      parent,
      main ? "main" : ""
    );
    b.onclick = fn;
    return b;
  }
  var region = (level2) => level2 > 10 ? t("\u9713\u8679\u90FD\u5E02", "Neon City") : t("\u9633\u5149\u5C0F\u9547", "Sunny Town");
  function menu() {
    ctx.clearRect(0, 0, width, height);
    $("city").style.visibility = "hidden";
    dialog("menu", t("\u541E\u566C\u5B87\u5B99", "Pocket Cosmos"));
    const cover = document.createElement("img");
    cover.src = (en ? "../../" : "../") + "covers/cosmos.webp";
    cover.alt = "MOMO";
    card.prepend(cover);
    node(
      "p",
      t(
        "\u62D6\u52A8\u6216\u6309\u65B9\u5411\u952E\u79FB\u52A8\u3002\u4ECE\u661F\u5C18\u5F00\u59CB\uFF0C\u541E\u6389\u6574\u5EA7\u57CE\u3002",
        "Drag or use arrows. Start with stardust. Swallow the city."
      )
    );
    btn(
      "\u25B6  " + region(profile.level) + " \xB7 " + profile.level,
      () => start(profile.level),
      true
    );
    const row = node("div", "", card, "row");
    btn(t("\u5173\u5361", "Levels"), levels, false, row);
    btn(t("\u6BCF\u65E5 60 \u79D2", "Daily 60s"), () => start(11, true), false, row);
    btn(t("\u6211\u7684\u661F\u7403", "Planet"), planet, false, row);
    if (profile.daily === day())
      node("small", t("\u4ECA\u65E5\u6700\u4F73 ", "Daily best ") + profile.best);
    const link = node("a", t("\u73A9\u6CD5\u653B\u7565", "How to play"));
    link.href = "../guide/cosmos/index.html";
    link.style.cssText = "display:inline-block;padding:4px 12px;margin-top:12px;font-size:13px";
  }
  function levels() {
    dialog("levels", t("\u661F\u9645\u65C5\u7A0B", "Star tour"));
    for (let j = 0; j < 2; j++) {
      node("p", region(j * 10 + 1));
      const grid = node("div", "", card, "grid");
      for (let i = 1 + 10 * j; i <= 10 + j * 10; i++)
        btn(
          String(i) + (profile.stars[i] ? " \u2605" : ""),
          () => start(i),
          false,
          grid
        ).disabled = i > profile.level;
    }
    btn(t("\u8FD4\u56DE", "Back"), menu);
  }
  function planet() {
    dialog("planet", t("\u58A8\u58A8\u7684\u661F\u7403", "MOMO\u2019s planet"));
    const globe = node("div", "", card, "planet"), build = ["\u{1F333}", "\u{1F6F0}\uFE0F", "\u{1F3D9}\uFE0F"];
    let n = 0;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < profile.built[i]; j++) {
        const r = Math.sqrt(n) * 15, a = n++ * 2.4;
        node("span", build[i], globe).style.cssText = "left:" + (77 + r * Math.cos(a)) + "px;top:" + (77 + r * Math.sin(a)) + "px";
      }
    node(
      "small",
      t(
        "\u541E\u566C\u690D\u7269\u3001\u6C7D\u8F66\u3001\u5EFA\u7B51\u83B7\u53D6\u6750\u6599",
        "Gather resources from plants, cars and buildings"
      )
    );
    for (let i = 0; i < 3; i++) {
      const cost = [12, 4, 6][i] * (profile.built[i] + 1);
      const max = profile.built[i] >= 6;
      btn(
        build[i] + "  " + t(["\u68EE\u6797", "\u536B\u661F", "\u57CE\u5E02"][i], ["Forest", "Satellite", "City"][i]) + "  " + profile.built[i] + "/6  \xB7  " + (max ? "\u2713" : profile.stock[i] + " / " + cost),
        () => {
          profile.stock[i] -= cost;
          profile.built[i]++;
          persist();
          event("planet_build", { building: i });
          planet();
        }
      ).disabled = max || profile.stock[i] < cost;
    }
    const row = node("div", "", card, "row");
    for (let i = 0; i < 4; i++) {
      const need = [0, 1, 5, 12][i];
      const b = btn(
        n < need ? "\u{1F512} " + need : profile.skin === i ? "\u2713" : "\u25CF",
        () => {
          profile.skin = i;
          persist();
          planet();
        },
        false,
        row
      );
      b.disabled = n < need;
      b.style.color = "#" + rings[i].toString(16);
    }
    node(
      "small",
      t("\u5EFA\u8BBE\u89E3\u9501\u5149\u73AF \xB7 \u5DF2\u5EFA ", "Build to unlock rings \xB7 Built ") + n + "/18"
    );
    if (!durable) node("small", t("\u5B58\u6863\u4E0D\u53EF\u7528", "Storage unavailable"));
    btn(t("\u8FD4\u56DE", "Back"), menu, true);
  }
  function resume() {
    previous = performance.now();
    state = "run";
    hud.hidden = false;
    panel.hidden = true;
    $("pause").disabled = false;
    field.focus({ preventScroll: true });
  }
  function pause() {
    if (state !== "run") return;
    dialog("pause", t("\u6682\u505C", "Paused"));
    node("p", region(w.level) + " \xB7 " + w.count + "/" + w.goal);
    for (const [i, v] of w.power.entries())
      if (v) node("small", skills[i] + " \xD7" + v);
    btn(t("\u7EE7\u7EED", "Resume"), resume, true);
    btn(t("\u653E\u5F03\u672C\u5C40", "Abandon round"), menu);
  }
  $("pause").onclick = pause;
  function start(level2, daily2 = false, challenge = 0) {
    $("city").style.visibility = "visible";
    w = new World(level2, daily2 ? day() : level2 * 6079, daily2);
    target = challenge;
    if (!render && !$("city").hidden)
      try {
        render = city($("city"));
      } catch {
        $("city").hidden = true;
      }
    burst = delta = stageMark = 0;
    resize();
    zoom = Math.min(width, height) / 220;
    save(
      "recent",
      [
        "cosmos",
        ...read("recent", []).filter((k) => k !== "cosmos")
      ].slice(0, 12)
    );
    resume();
    event("game_start", { map_seed: w.seed });
    pop(470);
  }
  function finish() {
    const won = w.count >= w.goal;
    if (won && !w.daily && w.level <= profile.level) {
      profile.stars[w.level] = true;
      profile.level = Math.max(profile.level, Math.min(20, w.level + 1));
    }
    if (w.daily) {
      profile.best = Math.max(
        w.score,
        profile.daily === w.seed ? profile.best : 0
      );
      profile.daily = w.seed;
    }
    profile.plays++;
    const gains = w.inventory.map((v) => Math.floor(v * (1 + 0.5 * w.power[7])));
    gains.forEach((v, i) => profile.stock[i] += v);
    persist();
    save("badges", { ...read("badges", {}), cosmos: true });
    const scores = read("scores_cosmos", {}), today = day(), week = Math.floor((today + 3) / 7);
    save("scores_cosmos", {
      today,
      week,
      daily: Math.max(w.score, scores.today === today ? scores.daily : 0),
      weekly: Math.max(w.score, scores.week === week ? scores.weekly : 0),
      best: Math.max(w.score, scores.best || 0)
    });
    event("game_end", {
      score: w.score,
      items: w.count,
      seconds: Math.round(w.elapsed),
      success: +won
    });
    dialog(
      "end",
      won ? t("\u661F\u9645\u5F81\u670D\u8005", "World devoured") : t("\u65C5\u7A0B\u7ED3\u7B97", "Round complete")
    );
    node(
      "p",
      "\u2605 " + w.score + "  \xB7  " + w.count + "/" + w.goal + "  \xB7  " + t("\u8FDE\u51FB ", "Combo ") + w.best
    );
    node("p", "\u{1F331} +" + gains[0] + "   \u2699\uFE0F +" + gains[1] + "   \u{1F3D9} +" + gains[2]);
    if (target)
      node(
        "p",
        w.score > target ? t("\u6311\u6218\u6210\u529F", "Challenge won") : t("\u6311\u6218\u76EE\u6807 ", "Beat ") + target
      );
    if (!durable) node("small", t("\u5B58\u6863\u4E0D\u53EF\u7528", "Storage unavailable"));
    if (won && !w.daily && w.level < 20 && profile.level > w.level)
      btn(t("\u4E0B\u4E00\u5173", "Next level"), () => start(w.level + 1), true);
    btn(t("\u518D\u73A9\u4E00\u6B21", "Replay"), () => {
      event("game_restart");
      start(w.level, w.daily, target);
    });
    btn(t("\u590D\u5236\u6311\u6218\u94FE\u63A5", "Copy challenge link"), async () => {
      const link = new URL(location.href);
      link.search = "";
      link.searchParams.set("stage", String(w.level));
      if (w.daily) link.searchParams.set("daily", String(w.seed));
      link.searchParams.set("beat", String(w.score));
      try {
        await navigator.clipboard.writeText(link.href);
        event("challenge_copy");
        node("small", t("\u5DF2\u590D\u5236", "Copied"));
      } catch {
        prompt(t("\u590D\u5236\u94FE\u63A5", "Copy link"), link.href);
      }
    });
    const row = node("div", "", card, "row");
    btn(t("\u5EFA\u8BBE\u661F\u7403", "Build planet"), planet, false, row);
    btn(t("\u4E3B\u9875", "Home"), menu, false, row);
  }
  function resize() {
    width = field.clientWidth;
    height = field.clientHeight;
    const d = Math.min(1.6, devicePixelRatio);
    field.width = width * d;
    field.height = height * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  window.addEventListener("resize", resize);
  function circle(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function draw(dt) {
    zoom += (Math.min(width, height) / (220 + w.radius * 6) - zoom) * dt * 3;
    const x = width / 2, y = height / 2, r = w.radius * zoom, color = "#" + rings[profile.skin].toString(16);
    ctx.clearRect(0, 0, width, height);
    if (render)
      try {
        render(w, width, height, zoom, rings[profile.skin]);
      } catch {
        render = null;
        $("city").hidden = true;
      }
    if (!render) {
      ctx.fillStyle = w.night ? "#353763" : "#418b80";
      ctx.fillRect(
        x - w.x * zoom,
        y - w.z * zoom * 0.8,
        1024 * zoom,
        1024 * zoom * 0.8
      );
      for (const o of w.objects) {
        if (o.sink >= 1) continue;
        const u = x + (o.x - w.x) * zoom * (1 - o.sink), v = y + (o.z - w.z) * zoom * 0.8 * (1 - o.sink);
        if (u < -30 || u > width + 30 || v < -30 || v > height + 30) continue;
        ctx.font = Math.ceil((10 + o.k * 5) * zoom * (1 - o.sink)) + "px system-ui";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(["\u2B50", "\u{1F333}", "\u{1F699}", "\u{1F3E0}", "\u{1F3E2}"][o.k], u, v);
      }
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.8);
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    circle(0, 0, r * 1.1, color);
    ctx.shadowBlur = 0;
    circle(0, 0, r, "#130c2e");
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      const a = w.elapsed * 3 + i * 2.09;
      ctx.arc(0, 0, r * 1.16, a, a + 1);
      ctx.stroke();
    }
    for (const i of [-1, 1]) {
      circle(r * 0.33 * i, -0.1 * r, r * 0.145, "white");
      circle(
        r * 0.33 * i + w.vx * 5e-4 * r,
        -0.09 * r + w.vz * 5e-4 * r,
        r * 0.076,
        "#1a143b"
      );
      circle(r * 0.52 * i, r * 0.18, r * 0.08, "#ff7e97");
    }
    ctx.beginPath();
    ctx.arc(0, r * 0.1, r * 0.17, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
    if (burst > 0) {
      burst = Math.max(0, burst - dt);
      const u = 1 - burst / 0.55;
      ctx.save();
      ctx.globalAlpha = 1 - u;
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6 + w.elapsed;
        circle(
          x + Math.cos(a) * (r + 40 * u),
          y + Math.sin(a) * (r + 40 * u) * 0.8,
          3 * (1 - u),
          i % 2 ? "#ffe283" : color
        );
      }
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.shadowBlur = 4;
      ctx.shadowColor = "#10143b";
      ctx.font = "900 20px system-ui";
      ctx.fillText("+" + delta, x, y - r - 15 - 26 * u);
      ctx.restore();
    }
    if (touch !== null) {
      circle(anchor[0], anchor[1], 33, "#ffffff50");
      circle(anchor[0] + dx * 26, anchor[1] + dz * 26, 13, "#ffffffca");
    }
    ctx.fillStyle = "#0c183bbb";
    ctx.fillRect(14, height - 86, 72, 72);
    for (const o of w.objects)
      if (!o.sink && o.k > 1) {
        ctx.fillStyle = "#c8dbff88";
        ctx.fillRect(17 + o.x * 0.064, height - 83 + o.z * 0.064, 2, 2);
      }
    circle(17 + w.x * 0.064, height - 83 + w.z * 0.064, 4, color);
    $("count").textContent = "\u25C9 " + w.count + "/" + w.goal;
    $("clock").textContent = "\u23F1 " + Math.ceil(w.time);
    $("points").textContent = "\u2605 " + w.score;
    const bar = $("bar");
    bar.max = w.goal;
    bar.value = w.count;
    $("note").textContent = w.elapsed < 5 ? t("\u62D6\u52A8\u79FB\u52A8 \xB7 \u5148\u627E\u5F69\u8272\u661F\u5C18", "Drag to move \xB7 Eat colorful gems") : w.chain >= 3 ? "\u{1F525} \xD7" + w.chain + "    " + ["\u{1F333}", "\u{1F699}", "\u{1F3E0}", "\u{1F3E2}", "\u{1F30C}"][stageMark] : w.count >= w.goal ? t("\u76EE\u6807\u8FBE\u6210 \xB7 \u7EE7\u7EED\u51B2\u5206", "Goal reached \xB7 Keep scoring") : t("\u4E0B\u4E00\u76EE\u6807 ", "Next ") + ["\u{1F333}", "\u{1F699}", "\u{1F3E0}", "\u{1F3E2}", "\u{1F30C}"][[8, 13, 23, 40, Infinity].findIndex(
      (k) => k > w.radius + w.power[3] * 4
    )];
    $("bank").hidden = w.daily || w.count < w.goal;
    $("dash").textContent = w.cool > 0 ? "\u26A1 " + Math.ceil(w.cool) : t("\u26A1 \u51B2\u523A", "\u26A1 Dash");
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (state !== "run") return;
    const dt = limit((now - previous) / 1e3, 0, 0.1);
    previous = now;
    const key = (a, b) => +(keys.has(a) || keys.has(b));
    const x = dx + key("ArrowRight", "KeyD") - key("ArrowLeft", "KeyA"), z = dz + key("ArrowDown", "KeyS") - key("ArrowUp", "KeyW"), len = Math.max(1, Math.hypot(x, z));
    const before = w.count, oldScore = w.score;
    w.step(dt, x / len, z / len);
    if (w.count > before) {
      if (burst < 0.32) {
        burst = 0.55;
        delta = w.score - oldScore;
      } else delta += w.score - oldScore;
      while (w.radius + w.power[3] * 4 >= thresholds[stageMark]) {
        stageMark++;
        event("size_up", { tier: stageMark, seconds: Math.round(w.elapsed) });
      }
      if (!before) event("first_swallow", { seconds: w.elapsed });
      pop(330 + Math.min(15, w.chain) * 27);
    }
    draw(dt);
    if (w.done) finish();
    else if (w.choices.length) {
      dialog("pick", t("\u9009\u62E9\u8FDB\u5316", "Choose evolution"));
      node(
        "small",
        t("\u8FDB\u5316\u7B49\u7EA7 ", "Evolution ") + w.rank + " \xB7 " + t("\u8BA1\u65F6\u5DF2\u6682\u505C", "Clock paused")
      );
      for (const i of w.choices)
        btn(skills[i], () => {
          w.choose(i);
          event("skill_pick", { skill: i, seconds: Math.round(w.elapsed) });
          pop(940);
          resume();
        });
    }
  }
  field.onpointerdown = (e) => {
    if (state !== "run" || touch !== null) return;
    field.setPointerCapture(e.pointerId);
    touch = e.pointerId;
    const rect = field.getBoundingClientRect();
    anchor = [e.clientX - rect.left, e.clientY - rect.top];
  };
  field.onpointermove = (e) => {
    if (touch !== e.pointerId) return;
    const rect = field.getBoundingClientRect();
    dx = (e.clientX - rect.left - anchor[0]) / 32;
    dz = (e.clientY - rect.top - anchor[1]) / 32;
    const len = Math.max(1, Math.hypot(dx, dz));
    dx /= len;
    dz /= len;
  };
  field.onlostpointercapture = (e) => {
    if (touch === e.pointerId) stop();
  };
  $("bank").textContent = t("\u7ED3\u7B97", "Bank run");
  $("bank").onclick = () => {
    if (state === "run" && !w.daily && w.count >= w.goal) finish();
  };
  $("dash").onclick = () => {
    if (state === "run") w.boost();
  };
  window.onkeydown = (e) => {
    if (e.code === "Escape") {
      if (state === "pause") resume();
      else pause();
      return;
    }
    if (state !== "run") return;
    if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
    if (e.code === "Space") w.boost();
    keys.add(e.code);
  };
  window.onkeyup = (e) => keys.delete(e.code);
  window.onblur = pause;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  var level = Number(params.get("stage"));
  var beat = Number(params.get("beat"));
  var daily = params.has("daily");
  if (Number.isInteger(level) && level >= 1 && level <= 20 && Number.isInteger(beat) && beat > 0 && beat < 1e7 && (!daily || Number(params.get("daily")) === day() && level === 11)) {
    dialog("challenge", t("\u597D\u53CB\u6311\u6218", "Friend challenge"));
    node("p", region(level) + " \xB7 " + level + "   \u2605 " + beat);
    btn(t("\u63A5\u53D7\u6311\u6218", "Play challenge"), () => start(level, daily, beat), true);
    btn(t("\u4E3B\u9875", "Home"), menu);
  } else menu();
  requestAnimationFrame(frame);
})();
