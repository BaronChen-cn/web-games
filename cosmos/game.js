(() => {
  // cosmos/effects.ts
  var cached;
  function effect(a, kind, f, at = a.currentTime) {
    function voice(from, to, duration, volume, noise = false) {
      const amp = a.createGain();
      amp.gain.setValueAtTime(1e-4, at);
      amp.gain.exponentialRampToValueAtTime(volume, at + 9e-3);
      amp.gain.exponentialRampToValueAtTime(1e-4, at + duration);
      amp.connect(a.destination);
      if (noise) {
        if (!cached || cached.sampleRate !== a.sampleRate) {
          cached = a.createBuffer(1, Math.floor(a.sampleRate * 0.7), a.sampleRate);
          const data = cached.getChannelData(0);
          for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        }
        const src = a.createBufferSource(), filter = a.createBiquadFilter();
        src.buffer = cached;
        filter.type = "bandpass";
        filter.Q.value = 0.8;
        filter.frequency.setValueAtTime(from, at);
        filter.frequency.exponentialRampToValueAtTime(to, at + duration);
        src.connect(filter);
        filter.connect(amp);
        src.start(at);
        src.stop(at + duration);
      } else {
        const osc = a.createOscillator();
        osc.frequency.setValueAtTime(from, at);
        osc.frequency.exponentialRampToValueAtTime(to, at + duration);
        osc.connect(amp);
        osc.start(at);
        osc.stop(at + duration);
      }
    }
    if (kind === "dash") {
      voice(3400, 160, 0.44, 0.28, true);
      voice(105, 400, 0.18, 0.07);
    } else if (kind === "crush" || kind === "boss") {
      voice(165, 34, 0.32, 0.19);
      voice(kind === "boss" ? 4300 : 1700, 90, 0.5, 0.32, true);
    } else if (kind === "evolve") {
      voice(290, 1550, 0.35, 0.09);
      voice(280, 3600, 0.47, 0.14, true);
    } else if (kind === "wood") {
      voice(900, 230, 0.16, 0.14, true);
      voice(290, 100, 0.1, 0.095);
    } else if (kind === "metal") {
      voice(1480, 810, 0.16, 0.04);
      voice(460, 120, 0.16, 0.07);
    } else voice(f, f * 0.42, 0.135, 0.08);
  }
  function aura(c, w2, r, color, reduced2) {
    const t2 = reduced2 ? 0 : w2.elapsed;
    c.save();
    c.scale(1, 0.8);
    const speed = Math.hypot(w2.vx, w2.vz);
    if (speed > 20 && !reduced2) {
      c.rotate(Math.atan2(w2.vz, w2.vx));
      const span = r * (w2.dash > 0 ? 3.1 : 1.55);
      for (let j = -3; j <= 3; j++) {
        const y = r * j * 0.26;
        const tail = c.createLinearGradient(-r * 0.55, y, -r - span, y);
        tail.addColorStop(0, color);
        tail.addColorStop(1, color + "00");
        c.strokeStyle = tail;
        c.lineWidth = Math.max(1, r * 0.08);
        c.beginPath();
        c.moveTo(-r * 0.55, y);
        c.lineTo(-r - span * (0.85 + 0.15 * Math.sin(t2 * 19 + j * 3)), y * 1.25);
        c.stroke();
      }
      c.rotate(-Math.atan2(w2.vz, w2.vx));
    }
    for (let i = 0; i < 16; i++) {
      const u = (i * 0.618 + t2 * 0.83) % 1, a = i * 2.4 + u * 2 + t2;
      const d = r * (1.1 + (1 - u) ** 2 * 1.55);
      c.fillStyle = i % 3 ? color : "#fff";
      c.globalAlpha = Math.sin(u * Math.PI) * 0.92;
      c.beginPath();
      c.arc(d * Math.cos(a), d * Math.sin(a), Math.max(1, r * 0.043), 0, 7);
      c.fill();
    }
    c.restore();
  }
  function guardian(c, x, y, r, w2, reduced2) {
    const phase = reduced2 ? 0 : w2.boss.phase;
    const armor = [
      "#ff83cd",
      "#78e8a3",
      "#70b3ff",
      "#e890ff",
      "#ffc865",
      "#44ecff",
      "#fff05d",
      "#83ffbf",
      "#ef90ff",
      "#ff8752"
    ][w2.bossIndex];
    const spikes = 7 + w2.bossIndex;
    c.save();
    c.translate(x, y);
    const glow = c.createRadialGradient(0, 0, r * 0.62, 0, 0, r * 1.56);
    glow.addColorStop(0, "#ff554ddd");
    glow.addColorStop(1, "#ff2e6200");
    c.fillStyle = glow;
    c.fillRect(-2 * r, -2 * r, 4 * r, 4 * r);
    for (let i = 0; i < spikes; i++) {
      c.save();
      c.rotate(phase * (w2.enraged ? 1.9 : 0.75) + i * Math.PI * 2 / spikes);
      const l = 1.33 + 0.12 * Math.sin(phase * 5 + i);
      c.beginPath();
      c.moveTo(-r * 0.27, -r * 0.9);
      c.lineTo(0, -r * l);
      c.lineTo(r * 0.27, -r * 0.9);
      c.fillStyle = i % 2 ? armor : w2.enraged ? "#ff3253" : "#ffe6aa";
      c.fill();
      c.restore();
    }
    const face = c.createRadialGradient(-0.3 * r, -0.5 * r, 0, 0, 0, r);
    face.addColorStop(0, armor);
    face.addColorStop(0.62, "#a32462");
    face.addColorStop(1, "#42133f");
    c.fillStyle = face;
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.fill();
    for (const i of [-1, 1]) {
      c.save();
      c.translate(i * r * 0.38, -r * 0.06);
      c.rotate(-i * 0.34);
      c.fillStyle = "#fff9c3";
      c.beginPath();
      c.ellipse(0, 0, r * 0.23, r * 0.15, 0, 0, 7);
      c.fill();
      c.fillStyle = "#401430";
      c.beginPath();
      c.arc(-i * r * 0.06, 0, r * 0.09, 0, 7);
      c.fill();
      c.restore();
    }
    c.strokeStyle = "#ffedb2";
    c.lineWidth = r * 0.09;
    c.beginPath();
    c.arc(0, r * 0.64, r * 0.32, 3.5, 5.9);
    c.stroke();
    for (let j = 0; j < w2.boss.hp; j++) {
      c.fillStyle = "#ffe6b7";
      c.fillRect((j - w2.boss.hp * 0.5) * r * 0.32, -r * 1.65, r * 0.26, r * 0.1);
    }
    c.restore();
  }
  function comet(c, w2, x, y, zoom2, reduced2) {
    const u = (w2.beacon.x - w2.x) * zoom2, v = (w2.beacon.z - w2.z) * zoom2 * 0.8;
    const scale = Math.min(
      1,
      Math.max(20, x - 27) / Math.max(1, Math.abs(u)),
      Math.max(24, y - (v < 0 ? 125 : 92)) / Math.max(1, Math.abs(v))
    );
    const color = w2.doubled ? "#ff80d7" : "#ffde59";
    c.save();
    c.translate(x + scale * u, y + scale * v);
    c.shadowColor = color;
    c.shadowBlur = 10;
    c.fillStyle = "#17163a";
    c.strokeStyle = color;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, 19, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.shadowBlur = 0;
    c.save();
    c.rotate(reduced2 ? 0 : Math.sin(w2.elapsed * 5) * 0.18);
    c.beginPath();
    for (let j = 0; j < 10; j++) {
      const a = Math.PI * j / 5, r = j % 2 ? 7 : 15;
      c.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
    }
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.restore();
    if (scale < 1) {
      c.rotate(Math.atan2(v, u));
      c.beginPath();
      c.moveTo(21, -7);
      c.lineTo(31, 0);
      c.lineTo(21, 7);
      c.lineWidth = 4;
      c.strokeStyle = "#17163a";
      c.stroke();
      c.fillStyle = color;
      c.fill();
    }
    c.restore();
  }
  function spectacle(c, w2, x, y, z, quiet) {
    c.save();
    const h = w2.hazard;
    if (h.left > 0) {
      const px = x + (h.x - w2.x) * z, py = y + (h.z - w2.z) * z * 0.8, r = h.r * z;
      c.beginPath();
      c.ellipse(px, py, r, r * 0.8, 0, 0, Math.PI * 2);
      c.fillStyle = "rgba(239,36,78,.21)";
      c.fill();
      c.strokeStyle = "#ff436e";
      c.lineWidth = 3;
      c.stroke();
      const radius = Math.min(1, h.left) * r;
      c.beginPath();
      c.ellipse(px, py, radius, radius * 0.8, 0, 0, Math.PI * 2);
      c.strokeStyle = "#fff0a7";
      c.lineWidth = 2;
      c.stroke();
      c.save();
      c.translate(px, py);
      c.rotate(-0.6);
      c.fillStyle = "#ff9e48";
      c.beginPath();
      c.moveTo(-9, 0);
      c.lineTo(0, -30);
      c.lineTo(9, 0);
      c.fill();
      c.fillStyle = "#ffeaba";
      c.beginPath();
      c.arc(0, 0, 9, 0, 7);
      c.fill();
      c.restore();
    }
    if (w2.fighting) {
      const u = (w2.boss.x - w2.x) * z, v = (w2.boss.z - w2.z) * z * 0.8;
      const scale = Math.min(
        1,
        Math.max(32, x - 42) / Math.max(1, Math.abs(u)),
        Math.max(32, y - (v < 0 ? 160 : 90)) / Math.max(1, Math.abs(v))
      );
      if (scale < 1) {
        c.save();
        c.translate(x + scale * u, y + scale * v);
        c.rotate(Math.atan2(v, u));
        c.fillStyle = "#ff4072";
        c.strokeStyle = "#ffefcd";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(18, 0);
        c.lineTo(-11, 13);
        c.lineTo(-6, 0);
        c.lineTo(-11, -13);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      }
    }
    for (let i = 0; i < w2.echoes; i++) {
      const e = w2.echo(i);
      c.save();
      c.translate(x + (e.x - w2.x) * z, y + (e.z - w2.z) * z * 0.8);
      c.fillStyle = "#26204f";
      c.strokeStyle = w2.linked(8) ? "#ffd464" : "#79fafa";
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(0, 0, 11, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = "white";
      for (const s of [-1, 1]) {
        c.beginPath();
        c.arc(s * 4, -1, 2, 0, 7);
        c.fill();
      }
      c.restore();
    }
    if (!quiet) {
      const age = w2.elapsed - w2.evolution;
      if (age >= 0 && age < 1) {
        c.globalAlpha = 1 - age;
        c.strokeStyle = "#aaffef";
        c.lineWidth = 4;
        c.beginPath();
        c.arc(x, y, w2.radius * z + age * 130, 0, 7);
        c.stroke();
        for (let i = 0; i < 22; i++) {
          const a = i * 2.4, d = w2.radius * z + age * (90 + i % 5 * 14);
          c.fillStyle = i % 2 ? "#fffbd7" : "#6ffadf";
          c.fillRect(x + d * Math.cos(a), y + d * Math.sin(a), 5, 5);
        }
        c.globalAlpha = 1;
      }
      if (w2.surge >= 0 || w2.biome >= 10) {
        c.fillStyle = ["#91ffed", "#9caeff", "#fff292"][w2.surge] || ["#afffee", "#a9baff", "#83ffcb", "#ffb6e5", "#ffc685"][w2.biome - 10];
        for (let i = 0; i < 38; i++) {
          const t2 = (i * 0.618 + w2.elapsed * (0.09 + i % 4 * 0.022)) % 1;
          c.globalAlpha = Math.sin(t2 * Math.PI) * 0.55;
          const a = i * 2.4 + t2 * 0.8;
          c.fillRect(
            x + Math.cos(a) * (1 - t2) * x * 1.5,
            y + Math.sin(a) * (1 - t2) * y * 1.5,
            2 + i % 3,
            2 + i % 3
          );
        }
      }
    }
    c.restore();
  }

  // cosmos/season.ts
  var seasonId = (day2) => Math.floor((day2 + 3) / 28);
  function season(p, day2) {
    const id = seasonId(day2);
    if (p.season?.id !== id)
      p.season = { id, points: 0, rounds: 0, wins: 0, top: 0 };
    return p.season;
  }
  function record(p, day2, w2, won) {
    const s = season(p, day2);
    const earned = Math.min(100, Math.floor((w2.total ?? w2.count) / 5)) + (won ? 50 : 0) + (w2.daily || w2.race ? 25 : 0);
    s.points += earned;
    s.rounds++;
    s.wins += +won;
    s.top = Math.max(s.top, w2.score);
    p.aurora ||= s.points >= 600;
    p.solar ||= !!p.stars[100];
    const mode = w2.expedition || (w2.hunt ? "hunt" : w2.daily ? "daily" : w2.race ? "race" : "tour");
    p.history = [
      { day: day2, level: w2.level, score: w2.score, mode, won },
      ...p.history || []
    ].slice(0, 10);
    p.highs = { ...p.highs, [mode]: Math.max(p.highs?.[mode] || 0, w2.score) };
    return earned;
  }
  function valid(p) {
    const n = (v, max = 1e9) => Number.isSafeInteger(v) && v >= 0 && v <= max;
    const three = (v, max) => Array.isArray(v) && v.length === 3 && v.every((x) => n(x, max));
    return p && Object.keys(p).every(
      (k) => /^[A-Za-z][A-Za-z0-9]*$/.test(k) && !["constructor", "prototype", "toString"].includes(k)
    ) && (!p.season || ["id", "points", "rounds", "wins", "top"].every((k) => n(p.season[k]))) && (!p.highs || [
      "tour",
      "daily",
      "race",
      "hunt",
      "endless",
      "survival",
      "duel",
      "rift"
    ].every((k) => p.highs[k] === void 0 || n(p.highs[k]))) && n(p.level, 150) && p.level >= 1 && three(p.stock, 1e9) && three(p.built, 6) && n(p.skin, 29) && (p.voyage === void 0 || p.voyage && n(p.voyage.days, 1e5) && n(p.voyage.last, 1e5) && n(p.voyage.mask, 4095) && n(p.voyage.bestWave) && n(p.voyage.secrets, 31)) && (p.skin < 12 || (p.skin < 24 ? !!(p.voyage?.mask & 1 << p.skin - 12) : p.voyage?.days >= [1, 2, 3, 7, 14, 28][p.skin - 24])) && (p.skin !== 10 || p.comet === true) && (p.skin !== 11 || p.eclipse === true) && [p.comet, p.eclipse].every(
      (v) => v === void 0 || typeof v === "boolean"
    ) && (p.hunt === void 0 || p.hunt && n(p.hunt.last, 1e5) && n(p.hunt.streak, 1e5) && p.hunt.streak > 0 && n(p.hunt.wins, 28) && p.hunt.wins > 0) && n(p.xp) && n(p.plays) && typeof p.stars === "object" && p.stars !== null && !Array.isArray(p.stars) && Object.entries(p.stars).every(([k, v]) => n(+k, 150) && v === true) && (!p.history || Array.isArray(p.history) && p.history.length <= 10 && p.history.every(
      (r) => r && n(r.day, 1e5) && n(r.level, 150) && r.level > 0 && n(r.score) && [
        "daily",
        "tour",
        "race",
        "hunt",
        "endless",
        "survival",
        "duel",
        "rift"
      ].includes(r.mode)
    )) && (!p.tasks || n(p.tasks.date) && ["values", "claimed"].every(
      (k) => Array.isArray(p.tasks[k]) && p.tasks[k].length === 4
    ) && p.tasks.values.every((v) => n(v)) && p.tasks.claimed.every((v) => typeof v === "boolean")) && (!p.nickname || typeof p.nickname === "string" && p.nickname.length <= 24);
  }
  function festival(day2) {
    const id = seasonId(day2), offset = (day2 + 3) % 28, week = Math.floor(offset / 7), theme = id <= 743 ? id % 3 : (id - 744) % 8;
    return {
      id,
      theme,
      week,
      level: [
        [11, 21, 71, 91],
        [31, 51, 81, 11],
        [61, 41, 21, 71],
        [101, 31, 111, 51],
        [111, 91, 101, 71],
        [121, 81, 51, 31],
        [131, 21, 61, 11],
        [141, 121, 71, 101]
      ][theme][week],
      remaining: 28 - offset,
      untilMap: 7 - offset % 7
    };
  }
  function festivalProgress(p, day2) {
    const run = p.hunt;
    return {
      wins: run && seasonId(run.last) === seasonId(day2) ? run.wins : 0,
      streak: run && run.last >= day2 - 1 && run.last <= day2 ? run.streak : 0,
      today: run?.last === day2
    };
  }
  function rewardHunt(p, day2) {
    if (p.hunt?.last >= day2) return 0;
    const prev = festivalProgress(p, day2);
    const streak = prev.streak + 1, wins = prev.wins + 1;
    p.hunt = { last: day2, streak, wins };
    const extra = 20 + Math.min(streak - 1, 4) * 10;
    p.xp += extra;
    if (streak >= 3) p.comet = true;
    if (wins >= 7) p.eclipse = true;
    return extra;
  }
  function logVoyage(p, today, w2, played) {
    const v = p.voyage ??= {
      last: 0,
      days: 0,
      mask: 0,
      bestWave: 0,
      secrets: 0
    };
    if (!played) return;
    if (today > v.last) {
      v.days++;
      v.last = today;
    }
    for (const i of w2.links) v.mask |= 1 << i;
    if (w2.endless) v.bestWave = Math.max(v.bestWave, w2.wave);
    if (w2.rift && w2.cleared) v.secrets |= 1 << w2.biome - 10;
  }

  // cosmos/globe.ts
  var yaw = 0;
  var pitch = 0.2;
  function globe(canvas, built, focus) {
    const c = canvas.getContext("2d"), R = 177;
    canvas.width = 580;
    canvas.height = 420;
    canvas.tabIndex = 0;
    const face = c.createImageData(R * 2, R * 2);
    const normals = [];
    for (let j = -R; j < R; j++)
      for (let i = -R; i < R; i++) {
        const x = i / R, y = j / R, z = Math.sqrt(1 - x * x - y * y);
        if (z > 0)
          normals.push(
            ((j + R) * 2 * R + i + R) * 4,
            x,
            y,
            z,
            0.61 + 0.44 * (-0.58 * x - 0.54 * y + 0.61 * z)
          );
      }
    const terrain = new Uint8Array(512 * 256);
    for (let i = 0; i < terrain.length; i++) {
      const u = i % 512 * Math.PI / 256, v = Math.floor(i / 512) * Math.PI / 256;
      const h = Math.sin(4 * u + Math.sin(v * 7)) + Math.cos(9 * v + Math.sin(u * 3) * 2) + 0.36 * Math.sin(13 * u + v * 19) + 0.2 * Math.cos(35 * u - 29 * v);
      terrain[i] = Math.abs(v - 1.57) > 1.18 ? 4 : h > 0.87 ? 3 : h > 0.45 ? 2 : h > 0.25 ? 1 : 0;
    }
    const colors = [
      [37, 111, 206],
      [53, 201, 222],
      [242, 215, 130],
      [80, 195, 139],
      [224, 250, 255]
    ];
    const points = built.flatMap(
      (n, k) => Array.from({ length: n }, (_, j) => ({
        k,
        a: j * 2.4 + k * 2.09,
        b: 0.68 * Math.sin(j * 3.9 + k * 2)
      }))
    );
    if (focus >= 0) {
      const point = points.filter((p) => p.k === focus).pop();
      if (point) {
        yaw = point.a;
        pitch = point.b;
      }
    }
    function draw2() {
      c.clearRect(0, 0, 580, 420);
      const cos = Math.cos(pitch), sin = Math.sin(pitch);
      const data = face.data;
      for (let n = 0; n < normals.length; n += 5) {
        const i = normals[n], x = normals[n + 1], y = normals[n + 2], z = normals[n + 3], light = normals[n + 4];
        const u = Math.floor((Math.atan2(x, z * cos - y * sin) + yaw) * 256 / Math.PI) & 511;
        const v = Math.min(
          255,
          Math.floor(
            128 + Math.asin(Math.max(-1, Math.min(1, y * cos + z * sin))) * 256 / Math.PI
          )
        );
        const col = colors[terrain[v * 512 + u]];
        for (let k = 0; k < 3; k++)
          data[i + k] = col[k] * light + (1 - z) ** 4 * 110;
        data[i + 3] = 255;
      }
      c.putImageData(face, 290 - R, 210 - R);
      const sorted = points.map((p) => {
        const a = p.a - yaw, x = Math.sin(a) * Math.cos(p.b), y = Math.sin(p.b), z = Math.cos(a) * Math.cos(p.b);
        return { ...p, x, y: y * cos - z * sin, z: z * cos + y * sin };
      }).sort((a, b) => a.z - b.z);
      c.textAlign = "center";
      c.textBaseline = "middle";
      for (const p of sorted) {
        const r = p.k === 1 ? 205 : 175;
        if (p.z < 0 && r * Math.hypot(p.x, p.y) < R) continue;
        const x = 290 + r * p.x, y = 210 + r * p.y;
        c.beginPath();
        c.ellipse(x, y, 18, 9, 0, 0, Math.PI * 2);
        c.fillStyle = "#17224c70";
        c.fill();
        c.font = 30 + 18 * Math.max(0, p.z) + "px system-ui";
        c.fillText(["\u{1F333}", "\u{1F6F0}\uFE0F", "\u{1F3D9}\uFE0F"][p.k], x, y - 13);
      }
    }
    let last = null;
    canvas.onpointerdown = (e) => {
      canvas.setPointerCapture(e.pointerId);
      last = [e.clientX, e.clientY];
    };
    canvas.onpointermove = (e) => {
      if (!last) return;
      yaw -= (e.clientX - last[0]) * 0.014;
      pitch = Math.max(
        -1.45,
        Math.min(1.45, pitch - (e.clientY - last[1]) * 0.014)
      );
      last = [e.clientX, e.clientY];
      draw2();
    };
    canvas.onlostpointercapture = () => {
      last = null;
    };
    canvas.onkeydown = (e) => {
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      yaw += e.key === "ArrowLeft" ? -0.35 : e.key === "ArrowRight" ? 0.35 : 0;
      pitch = Math.max(
        -1.45,
        Math.min(
          1.45,
          pitch + (e.key === "ArrowUp" ? -0.22 : e.key === "ArrowDown" ? 0.22 : 0)
        )
      );
      draw2();
    };
    draw2();
  }

  // cosmos/growth.ts
  var targets = [1, 1, 150, 25];
  var rewards = [20, 25, 35, 40];
  function dailyState(p, today) {
    if (p.tasks?.date !== today)
      p.tasks = {
        date: today,
        values: [1, 0, 0, 0],
        claimed: [false, false, false, false]
      };
    return p.tasks;
  }
  function settle(p, today, count, combo, won) {
    const q = dailyState(p, today);
    q.values[1]++;
    q.values[2] += count;
    q.values[3] = Math.max(combo, q.values[3]);
    const xp = Math.min(60, Math.floor(count / 5)) + (won ? 20 : 0);
    p.xp += xp;
    return xp;
  }
  function claim(p, date, i) {
    const q = dailyState(p, date);
    if (!targets[i] || q.claimed[i] || q.values[i] < targets[i]) return 0;
    q.claimed[i] = true;
    if (i === 0) {
      p.streak = p.lastDay === date - 1 ? p.streak + 1 : 1;
      p.lastDay = date;
      p.record = Math.max(p.record, p.streak);
    }
    const xp = rewards[i] + (i === 0 && p.streak % 7 === 0 ? 80 : 0);
    p.xp += xp;
    p.stock[i % 3] += i === 0 ? 12 : 6;
    return xp;
  }
  var rank = (xp) => 1 + Math.floor(xp / 100);
  function available(p) {
    const built = p.built.reduce((a, b) => a + b, 0);
    return [
      true,
      built >= 1,
      built >= 5,
      built >= 12,
      rank(p.xp) >= 2,
      rank(p.xp) >= 5,
      p.record >= 3,
      built === 18,
      !!p.aurora,
      !!p.solar,
      !!p.comet,
      !!p.eclipse,
      ...Array.from(
        { length: 12 },
        (_, i) => !!((p.voyage?.mask || 0) & 1 << i)
      ),
      ...[1, 2, 3, 7, 14, 28].map((d) => (p.voyage?.days || 0) >= d)
    ];
  }

  // cosmos/world.ts
  function rng(seed) {
    return () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  }
  var sizes = [4, 8, 13, 23, 40];
  var limit = (v, l, h) => Math.max(l, Math.min(h, v));
  var pairs = [
    [0, 8],
    [1, 9],
    [2, 10],
    [3, 11],
    [4, 12],
    [5, 13],
    [6, 14],
    [7, 15],
    [16, 17],
    [18, 19],
    [20, 21],
    [22, 23]
  ];
  var World = class _World {
    expedition = "";
    deck = 0;
    shuffle(deck) {
      if (!this.advanced) return;
      this.deck = deck;
      this.draws = rng(this.seed + 71 + deck);
      this.randomEvent = rng(this.seed + 743 + deck);
    }
    wave = 1;
    carried = 0;
    hearts = 3;
    hazard = { x: 0, z: 0, left: 0, r: 0 };
    nextStrike = 3;
    strikes = 0;
    surge = -1;
    surgeEnd = 0;
    nextSurge = 7;
    evolution = -10;
    randomEvent = rng(1);
    get advanced() {
      return !this.daily && !this.hunt && !this.race;
    }
    get total() {
      return this.carried + this.count;
    }
    get bossIndex() {
      return this.level / 10 - 6;
    }
    get enraged() {
      return this.fighting && this.boss.hp <= Math.ceil(this.maxHP / 2);
    }
    get maxHP() {
      return this.level === 100 || this.level === 150 ? 5 : this.level > 100 ? 4 : 3;
    }
    get echoes() {
      return Math.min(2, this.power[16] + this.power[17]);
    }
    echo(i) {
      const a = this.elapsed * 2.6 + Math.PI * i, d = this.radius + 38;
      return { x: this.x + Math.cos(a) * d, z: this.z + Math.sin(a) * d };
    }
    linked(i) {
      return this.power[pairs[i][0]] > 0 && this.power[pairs[i][1]] > 0;
    }
    get links() {
      return pairs.map((_, i) => i).filter((i) => this.linked(i));
    }
    get pulse() {
      return this.elapsed % 10 >= 6;
    }
    get escape() {
      return this.expedition === "survival";
    }
    get endless() {
      return this.expedition === "endless";
    }
    get rift() {
      return this.expedition === "rift";
    }
    get duel() {
      return this.expedition === "duel";
    }
    configure(mode, wave = 1) {
      this.expedition = mode;
      this.wave = wave;
      if (this.endless) {
        this.time = Math.max(32, 68 - wave * 3);
        this.goal = Math.min(580, 65 + wave * 25);
      }
      if (this.rift) {
        this.time = 50;
        this.goal = 105 + this.biome * 7;
        const id = this.biome - 10;
        this.objects.forEach((o, i) => {
          const a = i * 2.39996, r = Math.sqrt(i) * 14;
          let x = r * Math.cos(a), z = r * Math.sin(a);
          if (id === 0) {
            const ring = 60 + 55 * (i % 8);
            x = ring * Math.sin(a);
            z = ring * Math.cos(a);
          }
          if (id === 1) {
            x = (i % 9 - 4) * 92;
            z = i * 79 % 945 - 472;
          }
          if (id === 2) {
            x = r * Math.cos(r / 25 + i % 3 * 2.094);
            z = r * Math.sin(r / 25 + i % 3 * 2.094);
          }
          if (id === 3) {
            x = x * 0.43 + Math.sign(x) * 175;
            z = z * 0.43 + Math.sign(z) * 175;
          }
          if (id === 4) {
            x = i * 83 % 940 - 470;
            z = 140 * Math.sin(x / 90) + (i % 5 - 2) * 64;
          }
          if (i < 32) {
            x = i * 5;
            z = i * 5;
          }
          o.x = 504 + x;
          o.z = 504 + z;
          if (i < 90 || Math.hypot(x, z) < 100) o.k = 0;
        });
      }
      if (this.escape) {
        this.time = 75;
        this.goal = 75;
      }
      if (this.duel) {
        this.time = 45;
        this.goal = 0;
        this.radius = 28;
        this.objects = [];
      }
      return this;
    }
    nextWave() {
      if (!this.endless || !this.cleared) throw Error("Wave incomplete");
      const level2 = 1 + 10 * (this.wave % 15);
      const next = new _World(level2, this.seed + 257).configure(
        "endless",
        this.wave + 1
      );
      next.shuffle(this.deck);
      next.score = this.score + 500 * this.wave;
      next.carried = this.total;
      next.inventory = this.inventory.slice();
      next.power = this.power.slice();
      next.best = this.best;
      return next;
    }
    weather(dt) {
      if ((this.rift || this.escape || this.endless) && this.elapsed >= this.nextSurge) {
        this.surge = Math.floor(this.randomEvent() * 3);
        this.surgeEnd = this.elapsed + 6;
        this.nextSurge = this.elapsed + 13 + this.randomEvent() * 4;
      }
      if (this.elapsed >= this.surgeEnd) this.surge = -1;
      if (!this.escape && !this.fighting) return;
      const h = this.hazard;
      if (this.elapsed >= this.nextStrike) {
        const boss = this.fighting;
        const intensity = boss ? this.enraged ? 1 : 0 : this.elapsed / 75;
        const kind = boss ? this.bossIndex % 5 : Math.floor(this.randomEvent() * 5);
        h.x = this.x + (kind === 1 ? this.vx * 0.55 : 0);
        h.z = this.z + (kind === 1 ? this.vz * 0.55 : 0);
        h.r = [69, 56, 82, 62, 74][kind] + intensity * 12;
        h.left = [1.5, 1.25, 1.7, 1.15, 1.4][kind] - intensity * 0.22;
        this.nextStrike = this.elapsed + 3.7 - intensity * 1.55;
      }
      if (h.left > 0) {
        h.left -= dt;
        if (h.left <= 0 && this.dash <= 0 && Math.hypot(this.x - h.x, this.z - h.z) < h.r) {
          this.strikes++;
          this.impact = 0.24;
          if (this.escape) this.hearts--;
          else {
            this.time = Math.max(0, this.time - 2);
            this.heat = 0.65;
          }
        }
      }
    }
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
    hunt = false;
    stars = 0;
    beacon = { x: 504, z: 504 };
    get doubled() {
      return this.hunt && this.elapsed % 9 >= 6;
    }
    get progress() {
      return this.escape ? Math.floor(this.elapsed) : this.duel ? this.maxHP - this.boss.hp : this.hunt ? this.stars : this.count;
    }
    nextBeacon() {
      const a = this.draws() * Math.PI * 2, d = 100 + this.draws() * 55;
      const turn = (p, offset) => p + offset < 30 || p + offset > 994 ? p - offset : p + offset;
      this.beacon = {
        x: turn(this.x, Math.cos(a) * d),
        z: turn(this.z, Math.sin(a) * d)
      };
    }
    dashBites = 0;
    bonus = 0;
    get mission() {
      if (this.expedition || this.daily || this.race || this.hunt) return null;
      const index = (this.level - 1) % 3;
      const type = ["combo", "dash", "buildings"][index];
      const goal = [10 + this.biome * 3, 6 + this.biome * 2, 10 + this.biome * 5][index];
      const value = [this.best, this.dashBites, this.inventory[2]][index];
      return {
        type,
        goal,
        value: Math.min(goal, value),
        reward: 500 + this.biome * 100
      };
    }
    inventory = [0, 0, 0];
    power = Array(24).fill(0);
    choices = [];
    rank = 0;
    objects = [];
    draws;
    goal;
    night;
    level;
    seed;
    daily;
    biome;
    race;
    opponent = {
      x: 850,
      z: 840,
      radius: 8,
      count: 0,
      target: null
    };
    boss = { x: 512, z: 512, hp: 3, phase: 0 };
    get finale() {
      return !this.hunt && !this.daily && !this.race && this.level >= 60 && this.level % 10 === 0;
    }
    get fighting() {
      return this.finale && this.count >= this.goal && this.boss.hp > 0;
    }
    get cleared() {
      return this.escape ? this.hearts > 0 && this.time <= 0 : this.progress >= this.goal && !this.fighting;
    }
    impact = 0;
    heat = 0;
    get flow() {
      return this.biome === 2 ? Math.sin(this.elapsed * 0.66 + this.level) * 38 : 0;
    }
    get erupting() {
      return this.biome === 4 && this.elapsed % 10 >= 6;
    }
    constructor(level2, seed, daily2 = false, race2 = false, hunt = false) {
      this.hunt = hunt;
      this.race = race2;
      this.biome = Math.floor((level2 - 1) / 10);
      this.level = level2;
      if (!race2) this.boss.hp = this.maxHP;
      this.randomEvent = rng(seed + 743);
      this.seed = seed;
      this.daily = daily2;
      const random = rng(seed);
      this.draws = rng(seed + 71);
      this.time = hunt ? 45 : race2 ? 90 : daily2 ? 60 : 180;
      this.goal = hunt ? 16 : daily2 ? 220 : level2 > 100 ? 710 + (this.biome - 10) * 24 + (level2 - 1) % 10 * 12 : level2 <= 20 ? 160 + level2 * 28 : this.biome >= 8 ? 730 + (this.biome - 8) * 55 + (level2 - 1) % 10 * 8 : 510 + this.biome * 32 + (level2 - 1) % 10 * 15;
      if (hunt) this.nextBeacon();
      this.night = this.biome === 1 || this.biome >= 8;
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
      return this.time <= 0 || this.hearts <= 0 || !this.escape && !this.fighting && this.count + this.opponent.count === this.objects.length || this.finale && this.cleared;
    }
    boost() {
      if (this.cool <= 0) {
        this.dash = 1.25 + this.power[9] * 0.32 + (this.linked(1) ? 0.45 : 0);
        this.cool = this.hunt ? 3 : this.fighting ? 1.8 : Math.max(
          1.4,
          7 - this.power[5] - (this.linked(5) ? 1.5 : 0) - (this.biome === 11 ? 2 : 0)
        );
      }
    }
    choose(i) {
      if (!this.choices.includes(i)) return;
      this.power[i]++;
      this.evolution = this.elapsed;
      if (i === 2) this.time += 10;
      if (i === 10) this.time += 6;
      if (i === 20) this.time += 4;
      if (i === 21) {
        this.score += 400;
        this.cool = 0;
      }
      if (i === 13) this.cool = 0;
      if (i === 14) this.radius = Math.min(78, this.radius + 5);
      if ((i === 10 || i === 2) && this.linked(2)) this.time += 8;
      if ((i === 20 || i === 21) && this.linked(10)) {
        this.time += 5;
        this.score += 500;
      }
      this.choices = [];
    }
    // Both players consume the same objects. A captured item is immediately unavailable.
    chase(dt) {
      const bot = this.opponent;
      if (!bot.target || bot.target.sink) {
        let min = Infinity;
        bot.target = null;
        for (const o of this.objects) {
          if (o.sink || sizes[o.k] > bot.radius) continue;
          const d = (o.x - bot.x) ** 2 + (o.z - bot.z) ** 2;
          if (d < min) {
            min = d;
            bot.target = o;
          }
        }
      }
      if (!bot.target) return;
      const dx2 = bot.target.x - bot.x, dz2 = bot.target.z - bot.z;
      const speed = Math.min(
        1,
        dt * (54 + 3 * this.biome + bot.radius * 0.48) / Math.max(1, Math.hypot(dx2, dz2))
      );
      bot.x += dx2 * speed;
      bot.z += dz2 * speed;
      for (const o of this.objects) {
        if (o.sink || sizes[o.k] > bot.radius || Math.abs(o.x - bot.x) > bot.radius + 6)
          continue;
        if (Math.hypot(o.x - bot.x, o.z - bot.z) > bot.radius + 6) continue;
        o.rival = true;
        o.sink = 1e-3;
        bot.count++;
        bot.radius = Math.min(65, bot.radius + 0.26);
      }
    }
    step(dt, dx2, dz2) {
      if (this.choices.length || this.done) return;
      this.time = Math.max(0, this.time - dt);
      this.elapsed += dt;
      this.weather(dt);
      this.cool -= dt;
      this.dash -= dt;
      this.impact = Math.max(0, this.impact - dt);
      this.heat = Math.max(0, this.heat - dt);
      if (this.erupting && this.dash <= 0 && (this.x % 128 < 7 || this.x % 128 > 121 || this.z % 128 < 7 || this.z % 128 > 121))
        this.heat = 0.55;
      const traction = this.biome === 3 && this.dash <= 0 ? 3.6 : 12;
      const current = this.biome === 5 ? Math.sin(this.elapsed * 0.9) * 48 : 0;
      const boostLane = this.biome === 7 && (this.x % 128 < 10 || this.z % 128 < 10);
      const orbit = this.biome === 8 && this.dash <= 0 ? 0.085 : 0;
      const pulse = this.biome === 9 && this.pulse;
      const speed = (this.surge === 1 ? 1.4 : 1) * (this.biome === 12 && this.pulse ? 1.55 : 1) * (pulse ? 1.25 : 1) * (boostLane ? 1.55 : 1) * (this.heat > 0 && this.dash <= 0 ? 0.55 : 1) * (82 + this.radius * 0.8 + this.power[1] * 16 + this.power[13] * 8) * (this.dash > 0 ? 1.85 : 1);
      this.vx += (dx2 * speed + this.flow - orbit * (this.z - 512) - this.vx) * Math.min(1, dt * traction);
      this.vz += (dz2 * speed + current + orbit * (this.x - 512) - this.vz) * Math.min(1, dt * traction);
      if (this.biome === 13 && this.dash <= 0)
        this.vx += Math.sin(this.elapsed * 1.5) * dt * 540;
      this.x = limit(this.x + this.vx * dt, 5, 1019);
      this.z = limit(this.z + this.vz * dt, 5, 1019);
      if (this.hunt && Math.hypot(this.x - this.beacon.x, this.z - this.beacon.z) <= this.radius + 14) {
        const value = this.doubled ? 2 : 1;
        this.stars += value;
        this.score += 250 * value;
        this.nextBeacon();
      }
      if (this.elapsed - this.last > 2 + 0.55 * this.power[12] + (this.biome === 14 ? 1 : 0))
        this.chain = 0;
      const reach = (this.advanced && this.count >= 700 ? 26 : 0) + (this.surge === 0 ? 26 : 0) + (this.biome === 10 && this.elapsed >= 6 && this.elapsed % 6 < 2 ? 30 : 0) + (this.elapsed % 6 < 3 ? this.power[8] * 14 : 0) + (this.linked(0) ? 14 : 0) + (pulse ? 26 : 0) + (this.biome === 6 && this.elapsed % 8 < 3 ? 20 : 0) + this.radius + 7 + this.power[0] * 8 + (this.dash > 0 ? 10 : 0);
      const echoes = Array.from({ length: this.echoes }, (_, i) => this.echo(i));
      const echoReach = (this.linked(8) ? 26 : 12) + this.power[17] * 4;
      const crush = this.radius + this.power[3] * 4 + (this.dash > 0 ? this.power[11] * 10 : 0) + (this.linked(3) ? 6 : 0);
      const combo = 1 + this.power[4] + (this.linked(4) ? 2 : 0);
      const rich = this.linked(9);
      const jackpot = this.linked(11);
      for (const o of this.objects) {
        if (o.sink) {
          if (o.sink < 1)
            o.sink = Math.min(1, o.sink + dt * (o.k >= 3 ? 1.7 : 2.7));
          continue;
        }
        if (sizes[o.k] > crush) continue;
        const inRange = Math.abs(o.x - this.x) <= reach && Math.abs(o.z - this.z) <= reach && Math.hypot(o.x - this.x, o.z - this.z) <= reach;
        if (!inRange && (!echoes.length || !echoes.some((e) => Math.hypot(o.x - e.x, o.z - e.z) <= echoReach)))
          continue;
        o.sink = 1e-3;
        if (o.k >= 3) this.impact = Math.max(this.impact, o.k === 4 ? 0.22 : 0.12);
        if (this.dash > 0) this.dashBites++;
        this.count++;
        this.chain++;
        this.best = Math.max(this.best, this.chain);
        this.last = this.elapsed;
        this.inventory[o.k < 2 ? 0 : o.k === 2 ? 1 : 2]++;
        const bonus = (o.k === 0 ? this.power[18] * 14 : 0) + (o.k === 2 ? this.power[19] * 22 : 0) + (o.k >= 3 ? this.power[15] * 35 : 0) + (rich ? 12 : 0) + (this.dash > 0 ? this.power[22] * 18 : 0) + (this.chain % 10 === 0 ? this.power[23] * 100 : 0) + (jackpot && this.chain >= 10 ? 24 : 0);
        this.score += (10 * (o.k + 1) + Math.min(20, this.chain - 1) * combo + bonus) * (this.surge === 2 ? 2 : 1);
        this.radius = Math.min(
          this.hunt ? 22 : 78,
          this.radius + (0.26 + o.k * 0.048) * (1 + this.power[6] * 0.28 + (this.linked(6) ? 0.4 : 0))
        );
      }
      if (!this.bonus) {
        const m = this.mission;
        if (m && m.value === m.goal) {
          this.bonus = m.reward;
          this.score += m.reward;
        }
      }
      if (this.fighting) {
        const b = this.boss;
        if (!b.phase) {
          this.cool = 0;
          this.time = Math.max(this.time, this.level === 100 ? 35 : 25);
        }
        b.phase += dt;
        const path = this.bossIndex, angle = b.phase * (0.32 + 0.022 * path);
        b.x = 512 + Math.cos(angle) * (135 + path * 6);
        b.z = 512 + Math.sin(angle * (1 + path % 3 * 0.35)) * (125 + path * 5);
        if (this.enraged) {
          b.x += Math.sin(b.phase * 1.6) * 33;
          b.z += Math.cos(b.phase * 1.3) * 32;
        }
        if (this.dash > 0 && Math.hypot(this.x - b.x, this.z - b.z) < this.radius + 47) {
          b.hp--;
          this.dash = 0;
          this.impact = 0.22;
          this.score += 1500;
        }
      }
      if (this.race) this.chase(dt);
      if (!this.hunt && !this.escape && this.count >= [8, 32, 80, 165, 300, 500, 750][this.rank] && !this.done) {
        this.rank++;
        const pool = this.power.map((_, i) => i).filter(
          (i) => this.advanced ? i === 2 ? !this.power[i] : i < 8 ? this.power[i] < 4 : !this.power[i] : i < 8 && i !== 2 && !(i === 5 && this.power[5] >= 5)
        );
        if (this.advanced) {
          const mates = pool.filter(
            (i) => pairs.some(
              (pair) => pair.includes(i) && pair.some((j) => j !== i && this.power[j]) && !this.power[i]
            )
          );
          if (mates.length)
            this.choices.push(
              pool.splice(
                pool.indexOf(mates[Math.floor(this.draws() * mates.length)]),
                1
              )[0]
            );
          if (pool.length < 3) {
            for (const i of [0, 2, 4, 6, 7])
              if (!pool.includes(i) && !this.choices.includes(i)) pool.push(i);
          }
        }
        while (this.choices.length < 3)
          this.choices.push(
            pool.splice(Math.floor(this.draws() * pool.length), 1)[0]
          );
      }
    }
  };
  function capture(o, w2) {
    const center = o.rival ? w2.opponent : w2, t2 = o.sink, s = 1 - t2, angle = t2 * 2.8;
    const u = o.x - center.x, v = o.z - center.z;
    return {
      x: center.x + s * (u * Math.cos(angle) - v * Math.sin(angle)),
      z: center.z + s * (u * Math.sin(angle) + v * Math.cos(angle))
    };
  }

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
      new T.CylinderGeometry(0.5, 0.5, 1, 36),
      new T.ConeGeometry(0.7, 1, 4, 1, false, Math.PI / 4)
    ].map((geom, i) => {
      const mesh = new T.InstancedMesh(
        geom,
        new T.MeshLambertMaterial(),
        i === 0 ? 1e4 : 3600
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
      const s = 1 - o.sink, { x, z } = o.sink ? capture(o, w2) : o, k = o.k, c = shades[o.hue];
      const block = (a, b, d, u, v, l, col, shape = 0) => {
        const r = o.sink * (o.x > w2.x ? 1.45 : -1.45);
        const fall = k >= 3 ? 1 - Math.min(1, o.sink * 1.35) ** 2 : 1;
        part(
          x + (a * Math.cos(r) - b * Math.sin(r)) * s,
          (b * Math.cos(r) + a * Math.sin(r)) * s * fall + o.sink * 5,
          z + d * s,
          u * s,
          v * s,
          l * s,
          col,
          shape,
          r
        );
      };
      if (o.sink && k >= 3) {
        const t2 = o.sink;
        for (let j = 0; j < 9; j++) {
          const a = j * 2.4 + t2 * 4, dist = 42 * t2 * s * (1 + j % 3);
          part(
            x + Math.cos(a) * dist,
            2 + 110 * t2 * s,
            z + Math.sin(a) * dist,
            5 * s,
            8 * s,
            6 * s,
            j % 2 ? c : 16768137,
            0,
            a
          );
        }
      }
      const span = [6, 14, 17, 24, 26][k];
      if (!o.sink)
        part(
          x + 2,
          0.15,
          z - 1,
          span,
          0.18,
          span * 0.83,
          [
            5283469,
            2630724,
            13740654,
            8894940,
            3747917,
            1205376,
            5603669,
            2695241,
            1513281,
            4197955,
            1200996,
            1449832,
            1063001,
            4397408,
            8337496
          ][w2.biome],
          2
        );
      if (k === 0) {
        block(0, 4 + Math.sin(w2.elapsed * 3 + o.hue), 0, 7, 9, 7, c, 1);
        block(-1, 6 + Math.sin(w2.elapsed * 3 + o.hue), 1, 3, 3, 3, 16775078, 1);
      }
      if (w2.biome >= 10 && k === 4) {
        const variant = w2.biome - 10, gem = [8060159, 16181638, 8191931, 15237887, 16755853][variant];
        for (let j = 0; j < variant + 3; j++) {
          const a = j * 2 * Math.PI / (variant + 3) + w2.elapsed * 0.35;
          block(
            10 * Math.cos(a),
            12 + j * 3,
            10 * Math.sin(a),
            9,
            16 + 4 * variant,
            9,
            gem,
            1
          );
        }
        block(0, 16, 0, 15, 32, 15, 5722268, 2);
        block(0, 38 + Math.sin(w2.elapsed * 2) * 3, 0, 17, 22, 17, gem, 1);
        return;
      }
      if (w2.biome >= 8 && k === 2) {
        block(0, 6, 0, 8, 7, 19, 14015743, 1);
        block(0, 10, -2, 6, 5, 9, c, 1);
        for (const sign of [-1, 1]) {
          block(sign * 6, 5, 3, 7, 3, 9, c);
          block(sign * 4, 6, 10, 3, 3, 6, 7667711);
        }
        return;
      }
      if (w2.biome >= 8 && k === 3) {
        block(0, 8, 0, 11, 16, 11, 12504559, 2);
        block(0, 17, 0, 8, 6, 8, c, 1);
        for (const sign of [-1, 1]) {
          block(sign * 10, 9, 0, 10, 2, 16, 6911487);
          for (const j of [-5, 0, 5]) block(sign * 10, 10, j, 10, 1, 1, 12316415);
        }
        return;
      }
      if (k === 1) {
        block(0, 5, 0, 3, 10, 3, 10050373);
        if (w2.biome === 2) {
          for (let i = -1; i <= 1; i++)
            block(i * 7, 13, 0, 14, 6, 12, 1488514, 1);
        } else
          block(
            0,
            14,
            0,
            16,
            22,
            16,
            [
              2797430,
              5363145,
              2797430,
              5610692,
              14906166,
              16747680,
              3245633,
              8084479,
              7850751,
              16542552,
              5561034,
              8817919,
              7469243,
              16747485,
              16757093
            ][w2.biome],
            1
          );
        block(
          -2,
          20,
          0,
          10,
          12,
          10,
          [
            10413661,
            9934335,
            9821542,
            16252927,
            16755251,
            16764043,
            12116312,
            3730431,
            11309823,
            16768097,
            15859710,
            16052223,
            10223561,
            14992127,
            16764040
          ][w2.biome],
          1
        );
      }
      if (k === 2) {
        block(0, 4, 0, 18, 6, 10, c);
        block(0, 8, 0, 10, 5, 9, 2901610);
        block(0, 11, 0, 11, 1, 10, c);
        block(8, 5, 4, 3, 2, 3, 16774588);
        block(-8, 5, 4, 3, 2, 3, 14169165);
        block(0, 8, 4.6, 1, 5, 1, c);
        for (const i of [-6, 6]) block(i, 2, 5, 4, 4, 2, 2303031);
      }
      if (k === 3) {
        block(0, 8, 0, 21, 16, 18, 16771261);
        block(0, 21, 0, 26, 12, 23, w2.biome === 3 ? 16056319 : c, 3);
        block(4, 9, 9.7, 0.7, 5, 1, 16777215);
        block(6, 21, -3, 4, 10, 4, 11561314);
        block(-4, 5, 9, 5, 10, 1, 7492712);
        block(4, 9, 9, 6, 5, 1, 6929631);
      }
      if (k === 4 && w2.biome === 2) {
        for (let i = 0; i < 5; i++)
          block(
            0,
            4 + i * 8,
            0,
            22 - i * 2,
            8,
            22 - i * 2,
            i % 2 ? 16143427 : 16774611,
            2
          );
        block(0, 41, 0, 18, 3, 18, 3363192, 2);
        block(0, 46, 0, 11, 8, 11, 16768088, 2);
        block(0, 51, 0, 16, 4, 16, 16211028, 2);
        block(0, 55, 0, 8, 5, 8, 15553097, 2);
      } else if (k === 4 && w2.biome === 3) {
        block(0, 4, 0, 25, 8, 25, 14351103, 2);
        for (let i = -1; i <= 1; i++) {
          const h = i === 0 ? 57 : 32;
          block(i * 9, h / 2, 0, 14, h, 16, i === 0 ? 4371447 : 8817141, 1);
          block(i * 9, h * 0.78, 0, 7, 10, 8, 12122879, 1);
        }
      } else if (k === 4 && w2.biome === 4) {
        for (let i = 0; i < 5; i++)
          block(
            0,
            3 + i * 6,
            0,
            32 - i * 4,
            6,
            32 - i * 4,
            i % 2 ? 5780819 : 4336455,
            2
          );
        block(0, 31, 0, 13, 2, 13, 16734514, 2);
        for (let i = 0; i < 3; i++) {
          const phase = (w2.elapsed + i / 3 + o.hue * 0.14) % 1;
          block(
            (i - 1) * phase * 11,
            32 + phase * (1 - phase) * (w2.erupting ? 84 : 24),
            0,
            5,
            6,
            5,
            i % 2 ? 16740136 : 16763970,
            1
          );
        }
      } else if (k === 4 && w2.biome === 5) {
        block(0, 6, 0, 24, 10, 24, 16755576, 2);
        for (let j = -1; j <= 1; j++) {
          const h = 28 + 10 * Math.cos(j * 2);
          block(j * 8, h / 2, 0, 7, h, 8, 16741264, 2);
          block(j * 8, h, 0, 9, 10, 9, 16760949, 1);
        }
      } else if (k === 4 && w2.biome === 6) {
        block(0, 12, 0, 24, 20, 21, 7322209, 1);
        block(6, 25, 0, 9, 30, 10, 8833374);
        block(10, 40, 0, 16, 11, 13, 11852636);
        block(11, 41, 7, 3, 4, 1, 1185332);
        for (const j of [-6, 6]) block(j, 5, 6, 5, 10, 5, 6329670);
        block(-12, 14, 0, 15, 5, 5, 6329670);
      } else if (k === 4 && w2.biome === 7) {
        block(0, 27, 0, 14, 54, 14, 6517465);
        for (let i = 0; i < 4; i++)
          block(0, 12 + i * 12, 0, 24 - i * 2, 3, 24 - i * 2, 6553599, 2);
        block(0, 60 + Math.sin(w2.elapsed * 2), 0, 13, 18, 13, 16738511, 1);
      } else if (k === 4 && w2.biome >= 8) {
        const solar = w2.biome === 9;
        const y = 21 + Math.sin(w2.elapsed * 1.8 + o.hue) * 3;
        block(0, y, 0, 26, 26, 26, solar ? 16745779 : c, 1);
        block(0, y, 0, 36, 2, 36, solar ? 16768375 : 10153983, 2);
        for (let j = 0; j < 3; j++) {
          const a = w2.elapsed * 1.6 + j * 2.094;
          block(
            Math.cos(a) * 16,
            y + Math.sin(a) * 8,
            Math.sin(a) * 14,
            5,
            5,
            5,
            solar ? 16768357 : 15387647,
            1
          );
        }
      } else if (k === 4) {
        block(0, 25, 0, 24, 50, 24, w2.night ? 4605817 : 6322075);
        for (const j of [-6, 0, 6])
          block(j, 25, 12.6, 1, 50, 1, w2.night ? 3747933 : 5662858);
        block(-6, 58, 0, 1.4, 13, 1.4, 12112366);
        block(-6, 65, 0, 3, 3, 3, 16733542, 1);
        block(0, 51, 0, 25, 3, 25, c);
        block(3, 55, 0, 10, 6, 12, 13491961);
        for (let j = 7; j < 50; j += 9)
          block(0, j, 12, 18, 4, 1, w2.night ? 16763766 : 13104895);
      }
    }
    let px = Math.min(devicePixelRatio, 1.5), slow = 0, last = 0;
    return (w2, width2, height2, zoom2, ring) => {
      if (renderer.getContext().isContextLost()) throw Error("WebGL lost");
      const now = performance.now();
      slow = now - last > 38 && now - last < 200 ? slow + 1 : Math.max(0, slow - 1);
      last = now;
      if (slow >= 20) {
        px = Math.max(0.8, px - 0.25);
        slow = 0;
      }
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
      part(
        512,
        -4,
        512,
        1024,
        6,
        1024,
        [
          5731461,
          2236995,
          1486286,
          6731753,
          w2.erupting ? 16732456 : 8531762,
          607601,
          12097873,
          5321927,
          1380919,
          3411520,
          1129290,
          1382742,
          470840,
          3675478,
          5709884
        ][w2.biome]
      );
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 8; j++) {
          const x = 64 + i * 128, z = 64 + j * 128;
          if (w2.biome >= 8) {
            for (let n = 0; n < 9; n++) {
              const u = x + (j * 29 + n * 53) % 124 - 62, v = z + (i * 73 + n * 31) % 124 - 62;
              if (Math.abs(u - w2.x) > a + 20 || Math.abs(v - w2.z) > b * 1.25 + 20)
                continue;
              const sz = 1.1 + Math.sin(n + w2.elapsed * 2 + i) * 0.65;
              part(u, -0.6, v, sz, 0.25, sz, n % 3 ? 13028607 : 16767364);
            }
            continue;
          }
          part(
            x,
            -0.5,
            z,
            114,
            1,
            114,
            [
              8902310,
              5326969,
              16768400,
              14283263,
              6771309,
              2198701,
              9484626,
              3420265,
              3552360,
              5646162
            ][w2.biome]
          );
          if (w2.biome === 0 || w2.biome === 1) {
            for (const shift of [-5, -2, 1, 4]) {
              part(x + shift, -0.7, z - 64, 1.7, 0.3, 10, 14477548);
              part(x - 64, -0.7, z + shift, 10, 0.3, 1.7, 14477548);
            }
          }
          const stripe = [
            16767894,
            16738033,
            9763583,
            16449535,
            16757047,
            9306111,
            16772017,
            3341055,
            9813247,
            16764023
          ][w2.biome];
          part(
            x + (w2.biome === 2 ? w2.flow : w2.biome <= 1 ? 30 : 0),
            -0.8,
            z - 64,
            24,
            0.2,
            1,
            stripe
          );
          part(x - 64, -0.8, z + (w2.biome <= 1 ? 30 : 0), 1, 0.2, 24, stripe);
        }
      sun.position.x = -5 + Math.sin(w2.elapsed * 0.3) * 2;
      sun.intensity = w2.night ? 1.3 : w2.erupting ? 2.7 : 2.15;
      const r = w2.radius;
      part(w2.x, 0.6, w2.z, r * 2.25, 1, r * 2.25, ring, 2);
      part(w2.x, 1.35, w2.z, r * 2, 0.9, r * 2, 1050925, 2);
      for (const o of w2.objects)
        if (o.sink < 1 && (o.sink || Math.abs(o.x - w2.x) < a + 44 && Math.abs(o.z - w2.z) < b * 1.25 + 90))
          model(o, w2);
      for (const m of groups) {
        if (!m.count) continue;
        m.instanceMatrix.addUpdateRange(0, m.count * 16);
        m.instanceColor?.addUpdateRange(0, m.count * 3);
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
    xp: 0,
    record: 0,
    lastDay: 0,
    streak: 0,
    stars: {},
    daily: 0,
    best: 0,
    ...read("cosmos-v1", {})
  };
  if (profile.level === 100 && profile.stars[100]) profile.level = 101;
  if (profile.level === 80 && profile.stars[80]) profile.level = 81;
  if (profile.level === 50 && profile.stars[50]) profile.level = 51;
  if (profile.level === 20 && profile.stars[20]) profile.level = 21;
  var reduced = matchMedia("(prefers-reduced-motion: reduce)");
  var durable = true;
  function persist() {
    durable = save("cosmos-v1", profile);
  }
  var rings = [
    7207423,
    16747980,
    16765013,
    9043848,
    16742475,
    10079487,
    16738734,
    12033791,
    5570545,
    16756273,
    6549247,
    16746186,
    7731629,
    14138623,
    4509676,
    16743507,
    16767621,
    10026478,
    11204467,
    16553081,
    11569151,
    16759368,
    8831484,
    16207789,
    10745343,
    16699030,
    9891790,
    16752841,
    9603583,
    16772252
  ];
  var params = new URLSearchParams(location.search);
  var source = params.get("via") || "";
  var channel = [
    "brand",
    "clips",
    "guide",
    "passport",
    "collection",
    "friend",
    "atlas",
    "shorts",
    "tiktok",
    "instagram",
    "reddit",
    "bilibili"
  ].includes(source) ? source : "direct";
  function recordPlay() {
    const key = "cosmos_play_cohort", today = day(), first = read(key, null);
    if (!first) {
      if (save(key, { day: today, lang: en ? "en" : "zh", channel, last: today }))
        event("cosmos_first_play", { cohort_day: today });
      return;
    }
    const age = today - first.day;
    if ((age === 1 || age === 7) && today > first.last && save(key, { ...first, last: today })) {
      event("cosmos_d" + age, {
        site_lang: first.lang,
        channel: first.channel,
        cohort_day: first.day
      });
    }
  }
  function event(name, extra = {}) {
    const from = params.get("from");
    window.gtag?.("event", name, {
      game_id: "cosmos",
      channel,
      site_lang: en ? "en" : "zh",
      portal_lang: ["de", "es", "fr"].includes(from || "") ? from : en ? "en" : "zh",
      level: w?.level,
      mode: (match ? "local" : w?.expedition) || (w?.hunt ? "hunt" : w?.race ? "race" : w?.daily ? "daily" : "tour"),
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
    t("\u661F\u5C18 \xB7 \u7ED3\u7B97\u8D44\u6E90 +50%", "Stardust \xB7 +50% resources"),
    t("\u6F6E\u6C50 \xB7 \u6BCF 6 \u79D2\u5438\u529B +14 \u6301\u7EED 3 \u79D2", "Tide \xB7 +14 reach for 3s every 6s"),
    t("\u957F\u8DC3 \xB7 \u51B2\u523A\u5EF6\u957F 0.32 \u79D2", "Vault \xB7 dash lasts 0.32s longer"),
    t("\u6C99\u6F0F \xB7 \u65F6\u95F4 +6 \u79D2", "Hourglass \xB7 +6s"),
    t("\u7834\u58C1 \xB7 \u51B2\u523A\u65F6\u541E\u566C\u4E0A\u9650 +10", "Breach \xB7 +10 size while dashing"),
    t("\u4F59\u6E29 \xB7 \u8FDE\u51FB\u7A97\u53E3 +0.55 \u79D2", "Embers \xB7 combo window +0.55s"),
    t("\u8F7B\u7FBD \xB7 \u91CD\u7F6E\u51B2\u523A\uFF0C\u79FB\u901F +8", "Feather \xB7 reset dash, +8 speed"),
    t("\u5DE8\u6838 \xB7 \u4F53\u578B\u7ACB\u5373 +5", "Core \xB7 grow by 5 now"),
    t("\u62C6\u89E3 \xB7 \u5EFA\u7B51\u989D\u5916 +35 \u5206", "Salvage \xB7 +35 per building"),
    t("\u6708\u4F34 \xB7 \u53EC\u5524\u73AF\u7ED5\u541E\u566C\u7684\u5C0F\u536B\u661F", "Moon \xB7 summon an orbiting collector"),
    t("\u5F15\u822A \xB7 \u53EC\u5524\u536B\u661F\uFF0C\u91C7\u96C6\u8303\u56F4 +4", "Pilot \xB7 summon a moon, +4 moon reach"),
    t("\u6676\u77FF \xB7 \u661F\u5C18 +14 \u5206", "Quartz \xB7 +14 per gem"),
    t("\u8F66\u961F \xB7 \u8F66\u8F86 +22 \u5206", "Convoy \xB7 +22 per car"),
    t("\u56DE\u6EAF \xB7 \u65F6\u95F4 +4 \u79D2", "Rewind \xB7 +4s"),
    t("\u8DC3\u8FC1 \xB7 +400 \u5206\u5E76\u91CD\u7F6E\u51B2\u523A", "Warp \xB7 +400 and reset dash"),
    t("\u7A7F\u68AD \xB7 \u51B2\u523A\u541E\u566C +18 \u5206", "Slalom \xB7 +18 per dash bite"),
    t("\u5341\u8FDE \xB7 \u6BCF\u5341\u8FDE\u51FB +100 \u5206", "Decade \xB7 +100 every 10 combo")
  ];
  var links = [
    t("\u5F15\u529B\u4E95 \xB7 \u8303\u56F4 +14", "Gravity well \xB7 +14 reach"),
    t("\u5F57\u5C3E \xB7 \u51B2\u523A +0.45 \u79D2", "Comet trail \xB7 dash +0.45s"),
    t("\u65F6\u5149\u73AF \xB7 \u989D\u5916 +8 \u79D2", "Time loop \xB7 another 8s"),
    t("\u91CD\u9524 \xB7 \u541E\u566C\u4E0A\u9650 +6", "Hammer \xB7 +6 size limit"),
    t("\u72C2\u70ED \xB7 \u8FDE\u51FB\u7CFB\u6570 +2", "Fever \xB7 +2 combo factor"),
    t("\u5149\u901F \xB7 \u51B7\u5374 \u22121.5 \u79D2", "Lightspeed \xB7 cooldown \u22121.5s"),
    t("\u5DE8\u5316 \xB7 \u6210\u957F\u7CFB\u6570 +40%", "Titan \xB7 growth factor +40%"),
    t("\u56DE\u6536\u7AD9 \xB7 \u8D44\u6E90 +50%", "Recycler \xB7 +50% resources"),
    t("\u53CC\u6708 \xB7 \u536B\u661F\u8303\u56F4 +14", "Twin moons \xB7 +14 moon reach"),
    t("\u5546\u8DEF \xB7 \u6BCF\u4EF6 +12 \u5206", "Trade route \xB7 +12 per bite"),
    t("\u65F6\u95F4\u56CA \xB7 +5 \u79D2\u4E0E 500 \u5206", "Capsule \xB7 +5s and 500 points"),
    t("\u8FDE\u73AF \xB7 \u5341\u8FDE\u8D77\u6BCF\u4EF6 +24 \u5206", "Cascade \xB7 +24 per bite at combo 10+")
  ];
  var bosses = [
    t("\u6DF1\u6D77\u5B88\u536B", "Reef Warden"),
    t("\u5CA9\u7532\u9F99", "Stoneback"),
    t("\u8109\u51B2\u673A\u7532", "Pulse Engine"),
    t("\u661F\u73AF\u730E\u624B", "Orbit Hunter"),
    t("\u65E5\u5195\u4E4B\u773C", "Corona"),
    t("\u6676\u7C07\u5973\u738B", "Crystal Queen"),
    t("\u96F7\u7FFC", "Thunderwing"),
    t("\u6781\u5149\u9CB8", "Sky Whale"),
    t("\u65CB\u98CE\u738B", "Cyclone"),
    t("\u66AE\u5149\u53CC\u661F", "Twilight Twins")
  ];
  var trips = {
    rift: t("\u9690\u85CF\u661F\u57DF", "Secret rift"),
    endless: t("\u65E0\u5C3D\u8FDC\u5F81", "Endless"),
    survival: t("\u9668\u77F3\u751F\u5B58", "Survival"),
    duel: t("\u9996\u9886\u8BD5\u70BC", "Boss trial")
  };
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
  var lastFx = -1;
  function pop(f, kind = "gem") {
    if (muted || !window.AudioContext) return;
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
    if (kind !== "boss" && audio.currentTime - lastFx < 0.065 && ["gem", "wood", "metal", "crush"].includes(kind))
      return;
    lastFx = audio.currentTime;
    effect(audio, kind, f);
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
    $("space").style.transform = "";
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
  var region = (level2) => [
    t("\u9633\u5149\u5C0F\u9547", "Sunny Town"),
    t("\u9713\u8679\u90FD\u5E02", "Neon City"),
    t("\u70ED\u5E26\u6D77\u5C9B", "Tropical Isles"),
    t("\u51B0\u96EA\u738B\u56FD", "Frost Kingdom"),
    t("\u706B\u5C71\u5927\u9646", "Lava Lands"),
    t("\u73CA\u745A\u6DF1\u6D77", "Coral Depths"),
    t("\u6050\u9F99\u5C71\u8C37", "Dino Valley"),
    t("\u672A\u6765\u90FD\u5E02", "Cyber City"),
    t("\u661F\u73AF\u94F6\u6CB3", "Orbital Galaxy"),
    t("\u6052\u661F\u4E4B\u5FC3", "Solar Core"),
    t("\u6C34\u6676\u661F\u7A9F", "Crystal Grotto"),
    t("\u96F7\u66B4\u4E91\u6D77", "Thunder Sea"),
    t("\u6781\u5149\u5929\u5E55", "Aurora Sky"),
    t("\u98CE\u66B4\u4E4B\u773C", "Storm Eye"),
    t("\u66AE\u5149\u661F\u6E2F", "Twilight Port")
  ][Math.floor((level2 - 1) / 10)];
  var rules = [
    t("\u6536\u96C6\u661F\u5C18\uFF0C\u541E\u566C\u57CE\u5E02", "Collect gems and devour the city"),
    t("\u7559\u610F\u96F7\u8FBE\uFF0C\u5BFB\u627E\u9AD8\u697C", "Follow the radar to towers"),
    t("\u6D77\u6D41\u5DE6\u53F3\u6446\u52A8\uFF0C\u9006\u6D41\u65F6\u51B2\u523A", "Dash against the shifting current"),
    t("\u51B0\u9762\u4F1A\u6ED1\u884C\uFF0C\u63D0\u524D\u8F6C\u5411", "Ice is slippery. Turn early."),
    t("\u51B2\u523A\u7A7F\u8FC7\u53D1\u4EAE\u7684\u7194\u5CA9\u5E26", "Dash across glowing lava lanes"),
    t("\u5C0F\u5FC3\u4E0A\u4E0B\u6D8C\u52A8\u7684\u6D77\u6D41", "Ride the vertical currents"),
    t("\u6BCF 8 \u79D2\u89E6\u53D1 3 \u79D2\u5F3A\u5F15\u529B", "Magnet surge every 8 seconds"),
    t("\u6CBF\u53D1\u5149\u8F66\u9053\u52A0\u901F", "Speed up on neon lanes"),
    t("\u51B2\u523A\u6446\u8131\u8F68\u9053\u5F15\u529B", "Dash to break free of orbital pull"),
    t("\u6052\u661F\u8109\u51B2\u52A0\u901F\u5E76\u6269\u5927\u5F15\u529B", "Solar pulses boost speed and reach"),
    t("\u7B2C 6 \u79D2\u8D77\uFF0C\u6BCF 6 \u79D2\u589E\u5F3A\u5F15\u529B 2 \u79D2", "Crystal pull every 6s for 2s"),
    t("\u96F7\u66B4\u4E3A\u51B2\u523A\u7F29\u77ED 2 \u79D2\u51B7\u5374", "Lightning cuts dash cooldown by 2s"),
    t("\u6781\u5149\u6BCF 10 \u79D2\u52A0\u901F 4 \u79D2", "Aurora boosts speed for 4s every 10s"),
    t("\u5DE6\u53F3\u5F3A\u98CE\uFF0C\u51B2\u523A\u65F6\u4E0D\u53D7\u5F71\u54CD", "Dash through crosswinds"),
    t("\u66AE\u5149\u4E0B\u8FDE\u51FB\u65F6\u9650\u5EF6\u957F 1 \u79D2", "Twilight extends combos by 1s")
  ];
  function races() {
    dialog("races", t("\u9650\u65F6\u7ADE\u901F", "Time trial"));
    node(
      "p",
      t(
        "\u4E0E\u7535\u8111\u4E89\u62A2\u540C\u4E00\u5F20\u5730\u56FE\u4E0A\u7684\u7269\u4F53\u300290 \u79D2\u5185\u541E\u5F97\u66F4\u591A\u5C31\u8D62\u3002",
        "Race the CPU for 90 seconds. Most objects swallowed wins."
      )
    );
    for (let i = 0; i < 15; i++) {
      const level2 = i * 10 + 1;
      const button = btn(
        [
          "\u2600\uFE0F",
          "\u{1F303}",
          "\u{1F334}",
          "\u2744\uFE0F",
          "\u{1F30B}",
          "\u{1F420}",
          "\u{1F995}",
          "\u{1F6F8}",
          "\u{1FA90}",
          "\u2600\uFE0F",
          "\u{1F48E}",
          "\u{1F329}",
          "\u{1F30C}",
          "\u{1F300}",
          "\u{1F306}"
        ][i] + " " + region(level2),
        () => start(level2, false, 0, true)
      );
      node("small", rules[i], button);
    }
    btn(t("\u8FD4\u56DE", "Back"), menu);
  }
  var online = document.body.dataset.cloud === "enabled";
  var input = (hint, type = "text") => {
    const box = node("input");
    box.placeholder = hint;
    box.type = type;
    box.setAttribute("aria-label", hint);
    return box;
  };
  function stats() {
    dialog("stats", t("\u6211\u7684\u6218\u7EE9", "Player log"));
    const nickname = input(t("\u6635\u79F0", "Nickname"));
    nickname.maxLength = 16;
    nickname.value = profile.nickname || "MOMO";
    const feedback = node("small", t("\u4FDD\u5B58\u5728\u6B64\u6D4F\u89C8\u5668", "Stored in this browser"));
    btn(t("\u4FDD\u5B58\u6635\u79F0", "Save nickname"), () => {
      const value = nickname.value.trim();
      if (!/^[\p{L}\p{N}_ -]{1,16}$/u.test(value)) {
        feedback.textContent = t(
          "\u8BF7\u4F7F\u7528 1\u201316 \u4E2A\u5B57\u6BCD\u3001\u6C49\u5B57\u6216\u6570\u5B57",
          "Use 1\u201316 letters or digits"
        );
        return;
      }
      profile.nickname = value;
      persist();
      feedback.textContent = durable ? t("\u5DF2\u4FDD\u5B58", "Saved") : t("\u65E0\u6CD5\u5B58\u6863", "Save failed");
    });
    const s = season(profile, day());
    node("p", t("\u7B2C ", "Season ") + s.id + " \xB7 " + s.points + " / 600 \u2726");
    const bar = node("progress");
    bar.max = 600;
    bar.value = s.points;
    node(
      "small",
      t("\u8D5B\u5B63\u7ED3\u675F ", "Ends ") + new Date(((s.id + 1) * 28 - 3) * 864e5).toISOString().slice(0, 10) + " UTC"
    );
    node(
      "small",
      t(
        "\u6BCF\u541E 5 \u4EF6 +1\uFF08\u4E0A\u9650 100\uFF09\uFF0C\u80DC\u5229 +50\uFF0C\u6BCF\u65E5\u6216\u7ADE\u901F +25\u3002600 \u5206\u89E3\u9501\u6781\u5149\u3002",
        "Earn 1 per 5 items (max 100), 50 per win and 25 for daily or CPU runs. Unlock Aurora at 600."
      )
    );
    node(
      "p",
      t("\u672C\u5B63\u80DC\u573A ", "Season wins ") + s.wins + "/" + s.rounds + " \xB7 \u2605 " + s.top
    );
    const modes = {
      ...trips,
      hunt: t("\u8FFD\u661F", "Star hunt"),
      tour: t("\u65C5\u7A0B", "Tour"),
      daily: t("\u6BCF\u65E5", "Daily"),
      race: t("\u7ADE\u901F", "Race")
    };
    node(
      "small",
      t("\u5404\u6A21\u5F0F\u6700\u9AD8\u5206 \xB7 ", "High scores \xB7 ") + Object.keys(modes).map((k) => modes[k] + " " + (profile.highs?.[k] || 0)).join(" \xB7 ")
    );
    if (online)
      btn(
        t("\u8D26\u53F7\u3001\u4E91\u5B58\u6863\u4E0E\u6BCF\u65E5\u699C", "Account, saves & daily board"),
        () => cloud()
      ).id = "cloud";
    const tools = node("div", "", card, "orbit-tools");
    btn(
      t("\u5BFC\u51FA\u5B58\u6863", "Export save"),
      () => {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(
          new Blob([JSON.stringify(profile)], { type: "application/json" })
        );
        link.download = "cosmos-save.json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 5e3);
      },
      false,
      tools
    );
    btn(
      t("\u5BFC\u5165\u5B58\u6863", "Import save"),
      () => {
        const file = document.createElement("input");
        file.type = "file";
        file.accept = ".json";
        file.onchange = async () => {
          try {
            const data = file.files?.[0];
            if (!data || data.size > 6e4) throw Error();
            restore(JSON.parse(await data.text()));
          } catch {
            feedback.textContent = t("\u5B58\u6863\u4E0D\u53EF\u7528", "Invalid save");
          }
        };
        file.click();
      },
      false,
      tools
    );
    if (read("cosmos-previous", null))
      btn(
        t("\u6062\u590D\u4E0A\u6B21\u5BFC\u5165\u524D\u7684\u8FDB\u5EA6", "Undo last import"),
        () => restore(read("cosmos-previous", null))
      );
    btn(t("\u8FD4\u56DE", "Back"), menu, true);
    node("p", t("\u6700\u8FD1\u5341\u5C40", "Last ten rounds"));
    for (const r of profile.history || []) {
      node(
        "small",
        new Date(r.day * 864e5).toISOString().slice(5, 10) + " \xB7 " + modes[r.mode] + " " + r.level + " \xB7 " + r.score + (r.won ? " \u2713" : "")
      );
    }
  }
  function restore(data) {
    if (!valid(data)) throw Error();
    if (!confirm(
      t(
        "\u66FF\u6362\u672C\u673A\u8FDB\u5EA6\uFF1F\u5C06\u4FDD\u7559\u4E0A\u4E00\u6B21\u5907\u4EFD\u3002",
        "Replace local progress? A backup will be kept."
      )
    ))
      return;
    if (!save("cosmos-previous", profile) || !save("cosmos-v1", data))
      throw Error();
    location.reload();
  }
  async function api(action, data = {}) {
    const res = await fetch("/api/cosmos/" + action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw Error(String(res.status));
    return res.json();
  }
  var dailyRun = null;
  async function cloud() {
    dialog("cloud", t("\u4E91\u7AEF\u4E0E\u6BCF\u65E5\u699C", "Cloud & daily board"));
    const current = card, notice = node("small", t("\u6B63\u5728\u8FDE\u63A5", "Connecting"));
    const back = () => btn(t("\u8FD4\u56DE", "Back"), stats, true);
    function action(label, fn) {
      const b = btn(label, async () => {
        b.disabled = true;
        try {
          await fn();
        } catch (e) {
          notice.textContent = String(e).includes("409") ? t(
            "\u7248\u672C\u51B2\u7A81\u6216\u7528\u6237\u540D\u5DF2\u5B58\u5728\uFF0C\u8BF7\u5237\u65B0",
            "Conflict or name taken. Refresh first."
          ) : t(
            "\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u8F93\u5165\u6216\u91CD\u65B0\u767B\u5F55",
            "Check your input or sign in again"
          );
        } finally {
          b.disabled = false;
        }
      });
    }
    try {
      const user = await api("status");
      if (card !== current) return;
      notice.textContent = user.name + " \xB7 " + t("\u4E91\u5B58\u6863\u7248\u672C ", "Cloud revision ") + user.rev;
      action(t("\u4E0A\u4F20\u672C\u673A\u8FDB\u5EA6", "Upload local save"), async () => {
        if (user.rev && !confirm(t("\u8986\u76D6\u4E91\u7AEF\u5B58\u6863\uFF1F", "Overwrite cloud save?")))
          return;
        await api("upload", { rev: user.rev, profile });
        await cloud();
      });
      if (user.rev)
        action(
          t("\u6062\u590D\u4E91\u7AEF\u8FDB\u5EA6", "Restore cloud save"),
          async () => restore((await api("download")).profile)
        );
      if (dailyRun?.day === day())
        action(
          t("\u63D0\u4EA4\u4ECA\u65E5\u6210\u7EE9\u5E76\u516C\u5F00\u6635\u79F0", "Post today\u2019s run and public nickname"),
          async () => {
            await api("score", { ...dailyRun, nick: profile.nickname || "MOMO" });
            dailyRun = null;
            await cloud();
          }
        );
      action(t("\u9000\u51FA\u8D26\u53F7", "Sign out"), async () => {
        await api("logout");
        stats();
      });
      back();
      node("p", t("\u4ECA\u65E5\u5168\u7403\u699C \xB7 \u524D 20", "Daily top 20 worldwide"));
      if (!user.board.length) node("small", t("\u6682\u65E0\u6210\u7EE9", "No entries yet"));
      user.board.forEach(
        (r, i) => node("p", "#" + (i + 1) + "  " + r.nick + "  \u2605 " + r.score)
      );
    } catch (e) {
      if (card !== current) return;
      if (!String(e).includes("401")) {
        notice.textContent = t("\u670D\u52A1\u4E0D\u53EF\u7528", "Service unavailable");
        back();
        return;
      }
      notice.textContent = t(
        "\u8D26\u53F7\u9650 4\u201324 \u4F4D\u82F1\u6587\u3001\u6570\u5B57\u6216\u4E0B\u5212\u7EBF\uFF0C\u5BC6\u7801\u81F3\u5C11 12 \u4F4D\u3002\u4EC5\u4E3B\u52A8\u4E0A\u4F20\u5B58\u6863\uFF0C\u63D0\u4EA4\u6210\u7EE9\u65F6\u53D1\u9001\u64CD\u4F5C\u8BB0\u5F55\u3002",
        "Use 4\u201324 letters A\u2013Z, digits or underscores and a 12+ character password. Uploads are manual. Score submission sends gameplay inputs."
      );
      const name = input(t("\u8D26\u53F7", "Account")), password = input(t("\u5BC6\u7801", "Password"), "password");
      for (const [route, label] of [
        ["login", t("\u767B\u5F55", "Sign in")],
        ["register", t("\u6CE8\u518C", "Register")]
      ])
        action(label, async () => {
          await api(route, { name: name.value, password: password.value });
          await cloud();
        });
      back();
    }
  }
  function growth() {
    const q = dailyState(profile, day());
    const ready = targets.filter(
      (v, i) => q.values[i] >= v && !q.claimed[i]
    ).length;
    const line = node("div", "", card, "orbit-tools");
    btn(
      "\u{1F381} " + t("\u4EFB\u52A1", "Tasks") + (ready ? " \xB7 " + ready : ""),
      tasks,
      false,
      line
    ).id = "tasks";
    btn(
      "\u2726 " + t("\u56FE\u9274", "Skins") + " " + available(profile).filter(Boolean).length + "/" + rings.length,
      skins,
      false,
      line
    ).id = "skins";
    node(
      "small",
      "LV " + rank(profile.xp) + "  \xB7  " + profile.xp % 100 + " / 100 XP"
    );
  }
  function tasks() {
    dialog("tasks", t("\u6BCF\u65E5\u8865\u7ED9", "Daily supplies"));
    const today = day(), q = dailyState(profile, today);
    node(
      "p",
      "LV " + rank(profile.xp) + "  \xB7  " + profile.xp % 100 + " / 100 XP"
    );
    const days = profile.lastDay >= today - 1 ? profile.streak : 0;
    node(
      "small",
      t("\u8FDE\u7EED\u7B7E\u5230 ", "Check-in streak ") + days + t(" \u5929 \xB7 \u6BCF\u6EE1 7 \u5929\u989D\u5916 80 XP", " days \xB7 +80 XP every 7 days")
    );
    const strip = node("div", "", card, "week");
    for (let i = 1; i <= 7; i++)
      node(
        "span",
        i === 7 ? "\u2605" : String(i),
        strip,
        i <= (days - 1) % 7 + 1 ? "on" : ""
      );
    const labels = [
      t("\u4ECA\u65E5\u7B7E\u5230", "Check in"),
      t("\u7ED3\u7B97\u4E00\u5C40", "Finish a round"),
      t("\u7D2F\u8BA1\u541E\u566C", "Swallow items"),
      t("\u5355\u5C40\u8FDE\u51FB", "Best combo")
    ];
    targets.forEach((goal, i) => {
      const ready = q.values[i] >= goal;
      const b = btn(
        labels[i] + "  " + (q.claimed[i] ? "\u2713" : ready ? t("\u9886\u53D6", "Claim") : q.values[i] + "/" + goal),
        () => {
          if (day() !== today) {
            tasks();
            return;
          }
          const xp = claim(profile, today, i);
          if (!xp) return;
          persist();
          event("cosmos_reward", { reward_id: i, xp });
          pop(750);
          tasks();
        }
      );
      b.disabled = !ready || q.claimed[i];
      if (!b.disabled) b.className = "claim";
      node(
        "small",
        "+" + rewards[i] + " XP  \xB7  " + ["\u{1F331}", "\u2699\uFE0F", "\u{1F3D9}"][i % 3] + " +" + (i ? 6 : 12),
        b
      );
    });
    node(
      "small",
      durable ? t(
        "\u6BCF\u5929 00:00 UTC \u91CD\u7F6E \xB7 \u7ED3\u7B97\u540E\u8BA1\u5165\u4EFB\u52A1",
        "Resets at 00:00 UTC \xB7 Progress counts at round end"
      ) : t("\u5B58\u6863\u4E0D\u53EF\u7528", "Storage unavailable")
    );
    btn(t("\u8FD4\u56DE", "Back"), menu, true);
  }
  function skins() {
    dialog("skins", t("\u58A8\u58A8\u56FE\u9274", "MOMO collection"));
    const names = en ? [
      "Orbit",
      "Kitten",
      "Crown",
      "Moons",
      "Ember",
      "Frost",
      "Bloom",
      "Nova",
      "Aurora",
      "Solar",
      "Comet",
      "Eclipse"
    ] : [
      "\u521D\u59CB",
      "\u732B\u8033",
      "\u7687\u51A0",
      "\u536B\u661F",
      "\u706B\u7130",
      "\u51B0\u6676",
      "\u7E41\u82B1",
      "\u65B0\u661F",
      "\u6781\u5149",
      "\u6052\u661F",
      "\u6D41\u661F",
      "\u6708\u8680"
    ];
    names.push(
      ...links.map((l) => l.split(" \xB7 ")[0]),
      ...en ? ["Mist", "Amber", "Jade", "Sakura", "Nebula", "Polaris"] : ["\u8584\u96FE", "\u7425\u73C0", "\u7FE1\u7FE0", "\u6A31\u82B1", "\u661F\u4E91", "\u5317\u6781\u661F"]
    );
    node(
      "small",
      t("\u5DF2\u6E38\u73A9 ", "Active days ") + (profile.voyage?.days || 0) + t(
        " \u5929 \xB7 \u5B8C\u6210\u4E00\u5C40\u5E76\u4E3B\u52A8\u79FB\u52A8\u8BA1\u4E00\u5929",
        " \xB7 Move and finish a round to count a day"
      )
    );
    const requirements = [0, 1, 5, 12, 2, 5, 3, 18];
    const shelf = node("div", "", card, "closet");
    available(profile).forEach((ok, i) => {
      const b = btn(
        "",
        () => {
          profile.skin = i;
          persist();
          event("cosmos_skin", { skin_id: i });
          skins();
        },
        false,
        shelf
      );
      const icon = node("canvas", "", b);
      icon.width = 152;
      icon.height = 122;
      const c = icon.getContext("2d");
      c.translate(76, 66);
      const color = "#" + rings[i].toString(16);
      dress(c, i, 34, color, 0);
      c.beginPath();
      c.arc(0, 0, 34, 0, Math.PI * 2);
      c.fillStyle = "#141130";
      c.fill();
      c.lineWidth = 4;
      c.strokeStyle = color;
      c.stroke();
      for (const sign of [-1, 1]) {
        c.fillStyle = "white";
        c.beginPath();
        c.ellipse(sign * 12, -4, 5, 8, 0, 0, 7);
        c.fill();
      }
      c.beginPath();
      c.arc(0, 6, 6, 0, Math.PI);
      c.stroke();
      node("strong", names[i], b);
      b.disabled = !ok;
      const need = i >= 24 ? t("\u7D2F\u8BA1\u6E38\u73A9 ", "Play on ") + [1, 2, 3, 7, 14, 28][i - 24] + t(" \u5929", " days") : i >= 12 ? t("\u6FC0\u6D3B\u8054\u52A8 ", "Activate ") + names[i] : i === 10 ? t("\u8FFD\u661F\u8FDE\u80DC 3 \u5929", "Win hunts 3 days in a row") : i === 11 ? t("\u672C\u5B63\u8FFD\u661F\u80DC\u5229 7 \u5929", "Win hunts on 7 days this season") : i === 8 ? t("\u8D5B\u5B63 600 \u5206", "600 season pts") : i === 9 ? t("\u901A\u5173 100 \u5173", "Beat level 100") : i === 6 ? t("\u8FDE\u7B7E 3 \u5929", "3-day streak") : i === 4 || i === 5 ? "LV " + requirements[i] : t("\u5EFA\u9020 ", "Build ") + requirements[i];
      node(
        "small",
        profile.skin === i ? t("\u5DF2\u7A7F\u6234", "Equipped") : ok ? t("\u7A7F\u6234", "Equip") : need,
        b
      );
      if (profile.skin === i) b.className = "claim";
    });
    btn(t("\u8FD4\u56DE", "Back"), menu, true);
  }
  function dress(c, i, r, color, time) {
    c.save();
    c.fillStyle = color;
    if (i === 1)
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(s * r * 0.25, -r * 0.94);
        c.lineTo(s * r * 0.87, -r * 1.42);
        c.lineTo(s * r * 0.95, -r * 0.42);
        c.fill();
      }
    if (i === 2) {
      c.beginPath();
      c.moveTo(-r * 0.6, -r * 0.8);
      for (let j = -2; j <= 2; j++)
        c.lineTo(j * r * 0.28, -r * (j % 2 === 0 ? 1.45 : 1.05));
      c.lineTo(r * 0.6, -r * 0.8);
      c.fill();
    }
    if (i >= 12) {
      const rays = 4 + (i - 12) % 6, style = Math.floor((i - 12) / 6);
      c.rotate(time * (0.4 + style * 0.2));
      for (let j = 0; j < rays; j++) {
        c.rotate(Math.PI * 2 / rays);
        c.fillStyle = j % 2 === 0 ? color : "#fffbd6";
        c.beginPath();
        if (style === 0) {
          c.moveTo(0, -1.55 * r);
          c.lineTo(0.18 * r, -1.17 * r);
          c.lineTo(0, -0.98 * r);
          c.lineTo(-0.18 * r, -1.17 * r);
        } else if (style === 1)
          c.ellipse(0, -1.23 * r, r * 0.26, r * 0.12, 0.65, 0, 7);
        else {
          for (let k = 0; k < 8; k++) {
            const a = k * Math.PI / 4, d = (k % 2 ? 0.09 : 0.27) * r;
            c.lineTo(Math.sin(a) * d, -1.27 * r + Math.cos(a) * d);
          }
        }
        c.fill();
      }
    } else if (i === 10 || i === 11) {
      c.rotate(i === 10 ? -0.6 : 0.42);
      for (const sign of [-1, 1]) {
        c.save();
        c.scale(sign, 1);
        if (i === 10) {
          for (let j = 0; j < 3; j++) {
            c.fillStyle = ["#55edff", "#91baff", "#f5ffff"][j];
            c.beginPath();
            c.moveTo(0.8 * r, (0.36 - j * 0.31) * r);
            c.quadraticCurveTo(
              1.3 * r,
              (0.28 - j * 0.38) * r,
              (1.58 + j * 0.14) * r,
              (-0.08 - j * 0.45) * r
            );
            c.lineTo(0.82 * r, (0.58 - j * 0.3) * r);
            c.fill();
          }
        } else {
          c.beginPath();
          c.arc(0, 0, 1.36 * r, -1.2, 1.2);
          c.quadraticCurveTo(r * 1.67, 0, 0.49 * r, -1.27 * r);
          c.fill();
          c.fillStyle = "#ffeda9";
          c.beginPath();
          c.arc(1.54 * r, 0, 0.12 * r, 0, 7);
          c.fill();
        }
        c.restore();
      }
    } else if (i >= 3) {
      const n = [4, 9, 6, 10, 8, 12, 16][i - 3];
      c.rotate(time * (i === 3 ? 2 : 0.65));
      for (let j = 0; j < n; j++) {
        c.rotate(2 * Math.PI / n);
        c.fillStyle = j % 2 && i >= 4 ? "#fff4bb" : color;
        c.beginPath();
        if (i === 3 || i === 6)
          c.ellipse(0, r * 1.29, r * 0.14, r * (i === 6 ? 0.25 : 0.14), 0, 0, 7);
        else {
          c.moveTo(-r * 0.13, r);
          c.lineTo(i === 4 ? r * 0.3 : 0, r * (i === 7 && j % 2 ? 1.27 : 1.57));
          c.lineTo(r * 0.13, r);
        }
        c.fill();
      }
    }
    c.restore();
  }
  function poster() {
    const image = document.createElement("canvas");
    image.width = 900;
    image.height = 1200;
    const c = image.getContext("2d"), bg = c.createLinearGradient(0, 0, 900, 1200);
    bg.addColorStop(0, "#35266b");
    bg.addColorStop(1, "#081634");
    c.fillStyle = bg;
    c.fillRect(0, 0, 900, 1200);
    for (let i = 0; i < 130; i++) {
      c.fillStyle = "#bdefff88";
      c.fillRect(i * 173 % 900, i * i * 43 % 1200, 3, 3);
    }
    c.textAlign = "center";
    function label(text, y, size, color2 = "#ffffff") {
      c.fillStyle = color2;
      c.font = "800 " + size + "px system-ui";
      c.fillText(text, 450, y, 840);
    }
    label("POCKET COSMOS", 115, 62, "#93ffe2");
    label(
      region(w.level) + "   \xB7   " + (w.expedition ? trips[w.expedition] : w.hunt ? t("\u8FFD\u661F\u884C\u52A8", "Star Hunt") : w.race ? "CPU" : w.daily ? t("\u6BCF\u65E5\u6311\u6218", "Daily") : t("\u7B2C ", "Level ") + w.level),
      194,
      39
    );
    c.save();
    c.translate(450, 455);
    const color = "#" + rings[profile.skin].toString(16);
    dress(c, profile.skin, 143, color, 0);
    c.beginPath();
    c.arc(0, 0, 143, 0, 7);
    c.fillStyle = "#110b31";
    c.fill();
    c.strokeStyle = color;
    c.lineWidth = 10;
    c.stroke();
    for (const s of [-1, 1]) {
      c.fillStyle = "white";
      c.beginPath();
      c.ellipse(51 * s, -16, 24, 32, 0, 0, 7);
      c.fill();
    }
    c.beginPath();
    c.arc(0, 30, 28, 0, Math.PI);
    c.stroke();
    c.restore();
    label(profile.nickname || "MOMO", 713, 38, "#9dfaed");
    label("\u2605 " + w.score, 825, 106, "#ffda82");
    label(
      t("\u541E\u566C ", "Swallowed ") + w.count + "   \xB7   " + t("\u6700\u4F73\u8FDE\u51FB ", "Best combo ") + w.best,
      925,
      39
    );
    label(
      "play.mini-games.win/" + (en ? "en/" : "") + "cosmos/",
      1100,
      36,
      "#90eefa"
    );
    const a = document.createElement("a");
    a.download = "Pocket-Cosmos-" + w.score + ".png";
    a.href = image.toDataURL();
    a.click();
  }
  var themes = [
    t("\u9713\u8679\u6D41\u661F\u96E8", "Neon Showers"),
    t("\u6708\u5149\u6F6E\u6C50", "Moon Tides"),
    t("\u7194\u91D1\u661F\u6CB3", "Golden Orbit"),
    t("\u6676\u4F53\u82B1\u56ED", "Crystal Garden"),
    t("\u95EA\u7535\u56DE\u5ECA", "Lightning Run"),
    t("\u6781\u5149\u56DE\u58F0", "Aurora Echo"),
    t("\u98CE\u66B4\u8FFD\u8E2A", "Storm Chasers"),
    t("\u66AE\u5149\u5E86\u5178", "Twilight Festival")
  ];
  var match = null;
  function localLobby() {
    dialog("local", t("\u540C\u5C4F\u8F6E\u6D41\u8FFD\u661F", "Pass & play"));
    node(
      "p",
      t(
        "\u4E24\u4EBA\u8F6E\u6D41\u5728\u540C\u4E00\u53F0\u8BBE\u5907\u4E0A\u73A9 45 \u79D2\u3002\u4F7F\u7528\u540C\u4E00\u5F20\u5730\u56FE\uFF0C\u661F\u661F\u591A\u7684\u4EBA\u83B7\u80DC\u3002\u53CB\u8C0A\u8D5B\u4E0D\u5F71\u54CD\u5355\u4EBA\u5956\u52B1\u3002",
        "Take turns on this device. Each player has 45 seconds on the same map. Most stars wins. Friendly matches do not change solo rewards."
      )
    );
    btn(
      t("\u73A9\u5BB6\u4E00\u5F00\u59CB", "Start player 1"),
      () => {
        const seed = day();
        start(festival(seed).level, false, 0, false, true, "", { seed });
      },
      true
    ).id = "p1";
    btn(t("\u8FD4\u56DE", "Back"), huntLobby);
  }
  function passResult(game) {
    event("game_end", {
      score: w.score,
      stars: w.stars,
      seconds: Math.round(w.elapsed)
    });
    const a = game.first, b = w.stars;
    if (a === void 0) {
      dialog("pass", t("\u4EA4\u7ED9\u73A9\u5BB6\u4E8C", "Pass to player 2"));
      node("p", t("\u73A9\u5BB6\u4E00\u83B7\u5F97 ", "Player 1 collected ") + b + " \u2605");
      btn(
        t("\u73A9\u5BB6\u4E8C\u5F00\u59CB", "Start player 2"),
        () => start(w.level, false, 0, false, true, "", {
          seed: game.seed,
          first: b
        }),
        true
      ).id = "p2";
    } else {
      const winner = a > b ? 1 : 2;
      dialog(
        "match",
        a === b ? t("\u5E73\u5C40", "Draw") : t("\u73A9\u5BB6" + winner + "\u83B7\u80DC", "Player " + winner + " wins")
      );
      node("p", "P1  \u2605 " + a + "\u3000\xB7\u3000P2  \u2605 " + b).id = "matchResult";
      btn(t("\u518D\u6BD4\u4E00\u573A", "Rematch"), localLobby, true);
      event("local_match", { margin: Math.abs(a - b) });
    }
    btn(t("\u4E3B\u9875", "Home"), menu);
  }
  function huntLobby() {
    const now = day(), f = festival(now), p = festivalProgress(profile, now);
    dialog("festival", t("\u8FFD\u661F\u884C\u52A8", "Star Hunt"));
    const hero = node("div", "", card, "festival theme" + f.theme);
    node("strong", "\u2726  " + themes[f.theme], hero);
    node(
      "small",
      t("\u7B2C ", "Week ") + (f.week + 1) + t(" \u5468 \xB7 ", " \xB7 ") + region(f.level),
      hero
    );
    node(
      "small",
      t("\u5730\u56FE\u66F4\u65B0 ", "Map changes ") + new Date((now + f.untilMap) * 864e5).toISOString().slice(0, 10) + " UTC",
      hero
    );
    node(
      "p",
      t(
        "45 \u79D2\u6536\u96C6 16 \u9897\u661F\u3002\u8DDF\u968F\u91D1\u661F\uFF0C\u6BCF 9 \u79D2\u7684\u6700\u540E 3 \u79D2\u7C89\u661F\u8BA1\u53CC\u500D\u3002\u51B2\u523A\u51B7\u5374 3 \u79D2\u3002",
        "Catch 16 stars in 45s. Follow the gold star. Pink stars count twice in the last 3s of each 9s cycle. Dash recharges in 3s."
      )
    );
    btn(
      t("\u5F00\u59CB\u8FFD\u661F \xB7 45 \u79D2", "Start hunt \xB7 45s"),
      () => {
        if (now !== day()) {
          huntLobby();
          return;
        }
        start(f.level, false, 0, false, true);
      },
      true
    ).id = "huntStart";
    btn(t("\u53CC\u4EBA\u8F6E\u6D41\u6311\u6218", "Pass & play"), localLobby).id = "passPlay";
    node(
      "small",
      p.today ? t(
        "\u4ECA\u65E5\u9996\u80DC\u5DF2\u9886\uFF0C\u4ECD\u53EF\u5237\u65B0\u7EAA\u5F55",
        "First win claimed. Chase a new high score!"
      ) : t("\u4ECA\u65E5\u9996\u80DC\u5956\u52B1 ", "First win today ") + "+" + (20 + Math.min(p.streak, 4) * 10) + " XP"
    );
    node(
      "small",
      t("\u8FFD\u661F\u6700\u9AD8\u5206 ", "Hunt best ") + "\u2605 " + (profile.highs?.hunt || 0)
    );
    const strip = node("div", "", card, "week");
    for (let i = 1; i <= 7; i++)
      node("span", i <= p.wins ? "\u2605" : String(i), strip, i <= p.wins ? "on" : "");
    node(
      "p",
      t("\u8FDE\u80DC ", "Streak ") + p.streak + t(" \u5929 \xB7 \u672C\u5B63\u80DC\u5229 ", " days \xB7 Season wins ") + p.wins + t(" \u5929", " days")
    );
    node(
      "small",
      (profile.comet ? "\u2713 " : "") + t("\u6D41\u661F \xB7 \u8FDE\u7EED 3 \u5929\u83B7\u80DC", "Comet \xB7 Win 3 days in a row")
    );
    node(
      "small",
      (profile.eclipse ? "\u2713 " : "") + t("\u6708\u8680 \xB7 \u672C\u8D5B\u5B63\u7D2F\u8BA1 7 \u5929\u83B7\u80DC", "Eclipse \xB7 Win on 7 days this season")
    );
    node(
      "small",
      t(
        "\u6BCF\u5929\u53EA\u8BA1\u9996\u6B21\u80DC\u5229\uFF0CUTC \u96F6\u70B9\u91CD\u7F6E\u3002\u8DE8\u5B63\u4FDD\u7559\u8FDE\u80DC\u548C\u76AE\u80A4\u3002\u672C\u5B63\u5269\u4F59 ",
        "First win per UTC day. Streaks and skins carry over. Season days left: "
      ) + f.remaining + t(" \u5929", "")
    );
    btn(t("\u8FD4\u56DE", "Back"), menu);
  }
  function arcade() {
    dialog("arcade", t("\u661F\u9645\u63A2\u9669", "Expeditions"));
    node(
      "p",
      t(
        "\u6BCF\u6CE2\u8FBE\u6807\u81EA\u52A8\u6362\u56FE\u3002\u4FDD\u7559\u6280\u80FD\uFF0C\u5012\u8BA1\u65F6\u9010\u6CE2\u7F29\u77ED\u3002\u968F\u65F6\u7ED3\u7B97\u3002",
        "Clear the target to warp. Keep your skills as the clock shrinks. Bank at any time."
      )
    );
    btn(
      "\u221E  " + trips.endless,
      () => start(1, false, 0, false, false, "endless"),
      true
    ).id = "endless";
    node(
      "p",
      t(
        "\u575A\u6301 75 \u79D2\uFF0C\u907F\u5F00\u7EA2\u5708\u3002\u51B2\u523A\u514D\u4F24\uFF0C\u4E09\u6B21\u547D\u4E2D\u7ED3\u675F\u3002",
        "Survive 75s. Leave the red circles or dash at impact. Three hits end the run."
      )
    );
    btn(
      "\u2604  " + trips.survival,
      () => start(71, false, 0, false, false, "survival")
    ).id = "survival";
    node(
      "p",
      trips.duel + " \xB7 " + t("\u51B2\u523A\u649E\u51FB\uFF0C\u7EA2\u5708\u547D\u4E2D\u6263 2 \u79D2", "Ram with Dash. Red hits cost 2s.")
    );
    const grid = node("div", "", card, "duels");
    bosses.forEach(
      (name, i) => btn(
        name,
        () => start(60 + i * 10, false, 0, false, false, "duel"),
        false,
        grid
      )
    );
    btn(t("\u6280\u80FD\u624B\u518C", "Skill book"), book);
    btn(t("\u9690\u85CF\u661F\u57DF \xB7 5 \u5F20\u5730\u56FE", "Secret rifts \xB7 5 maps"), rifts).id = "rifts";
    btn(t("\u8FD4\u56DE", "Back"), menu);
  }
  function rifts() {
    dialog("rifts", trips.rift);
    node(
      "p",
      t(
        "\u4E3B\u52A8\u79FB\u52A8\u5E76\u5B8C\u6210\u6E38\u620F\uFF0C\u6309\u7D2F\u8BA1\u6E38\u73A9\u5929\u6570\u89E3\u9501\u3002\u6BCF\u5F20\u5730\u56FE 50 \u79D2\u8D77\uFF0C\u53EF\u901A\u8FC7\u6280\u80FD\u52A0\u65F6\u3002",
        "Move and finish rounds to earn active days. Each map starts with 50 seconds. Skills can extend it."
      )
    );
    const labels = en ? ["Eight rings", "Rail yard", "Triple spiral", "Four islands", "Sine wave"] : ["\u516B\u91CD\u73AF", "\u5E73\u884C\u822A\u9053", "\u4E09\u81C2\u661F\u65CB", "\u56DB\u65B9\u7FA4\u5C9B", "\u6F6E\u6C50\u66F2\u7EBF"];
    [1, 2, 3, 7, 14].forEach((d, i) => {
      const ok = (profile.voyage?.days || 0) >= d;
      btn(
        (ok ? profile.voyage.secrets & 1 << i ? "\u2713 " : "\u25B6 " : "\u{1F512} ") + labels[i] + " \xB7 " + d + t(" \u5929", " days"),
        () => start(101 + i * 10, false, 0, false, false, "rift")
      ).disabled = !ok;
    });
    btn(t("\u8FD4\u56DE", "Back"), arcade);
  }
  function book() {
    dialog("book", t("\u6280\u80FD\u8054\u52A8", "Skill combos"));
    node(
      "p",
      t(
        "\u95EF\u5173\u6216\u65E0\u5C3D\u8FDC\u5F81\u4E2D\u96C6\u9F50\u914D\u5BF9\u6280\u80FD\uFF0C\u81EA\u52A8\u6FC0\u6D3B\u8054\u52A8\u3002",
        "Pair upgrades in Tour or Endless for an automatic combo."
      )
    );
    const paths = [
      t("\u9ED1\u6D1E\u5438\u9644", "Gravity"),
      t("\u6781\u901F\u51B2\u523A", "Speed"),
      t("\u65F6\u7A7A\u63A7\u5236", "Time"),
      t("\u5DE8\u578B\u6210\u957F", "Growth"),
      t("\u8FDE\u51FB\u7206\u5206", "Combos"),
      t("\u536B\u661F\u4E0E\u91C7\u96C6", "Collectors")
    ];
    const builds = [
      [0, 9],
      [1, 5],
      [2, 10],
      [3, 6],
      [4, 11],
      [8, 7]
    ];
    builds.forEach((group, k) => {
      node("p", paths[k]);
      group.forEach((i) => {
        const [a, b] = pairs[i];
        const box = node("div", "", card, "pair");
        node(
          "strong",
          ((profile.voyage?.mask || 0) & 1 << i ? "\u2713 " : "") + links[i],
          box
        );
        node("small", skills[a], box);
        node("small", skills[b], box);
      });
    });
    btn(t("\u8FD4\u56DE", "Back"), arcade, true);
  }
  function menu() {
    match = null;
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
    btn(t("\u6211\u7684\u661F\u7403", "Planet"), () => planet(), false, row);
    btn(t("\u{1F3C1} 90 \u79D2\u4EBA\u673A\u7ADE\u901F \xB7 \u5341\u4E94\u5F20\u5730\u56FE", "\u{1F3C1} 90s CPU race \xB7 15 maps"), races);
    btn(
      t("\u221E  \u65E0\u5C3D\u8FDC\u5F81 \xB7 \u751F\u5B58 \xB7 \u9996\u9886\u8BD5\u70BC", "\u221E  Endless \xB7 Survival \xB7 Boss trials"),
      arcade
    ).id = "expeditions";
    const f = festival(day());
    const invite = btn(
      "\u2726 " + t("\u8FFD\u661F\u884C\u52A8", "Star Hunt") + " \xB7 " + themes[f.theme] + " \xB7 45s",
      huntLobby
    );
    invite.id = "hunt";
    invite.className = "festival theme" + f.theme;
    growth();
    btn(
      (profile.nickname || "MOMO") + " \xB7 " + t("\u8D5B\u5B63\u4E0E\u6218\u7EE9", "Season & stats"),
      stats
    ).id = "stats";
    if (profile.daily === day())
      node("small", t("\u4ECA\u65E5\u6700\u4F73 ", "Daily best ") + profile.best);
    const link = node("a", t("\u73A9\u6CD5\u653B\u7565", "How to play"));
    link.href = "../guide/cosmos/index.html";
    const atlas = node("a", t("\u5173\u5361\u5730\u56FE", "Level atlas"));
    atlas.href = "../pocket-cosmos/worlds/";
    atlas.style.cssText = "display:inline-block;padding:4px 10px;font-size:13px";
    link.style.cssText = "display:inline-block;padding:4px 12px;margin-top:12px;font-size:13px";
    const trailer = node("a", t("\u89C2\u770B\u9884\u544A", "Watch trailer"));
    trailer.href = "../pocket-cosmos/index.html";
    trailer.style.cssText = link.style.cssText;
  }
  function levels() {
    dialog("levels", t("\u661F\u9645\u65C5\u7A0B", "Star tour"));
    for (let j = 0; j < 15; j++) {
      node("p", region(j * 10 + 1));
      const grid = node("div", "", card, "grid");
      for (let i = 1 + 10 * j; i <= 10 + j * 10; i++)
        btn(
          String(i) + (profile.stars[i] ? " \u2605" : i >= 60 && i % 10 === 0 ? " \u265B" : ""),
          () => start(i),
          false,
          grid
        ).disabled = i > profile.level;
    }
    btn(t("\u8FD4\u56DE", "Back"), menu);
  }
  function planet(focus = -1) {
    dialog("planet", t("\u58A8\u58A8\u7684\u661F\u7403", "MOMO\u2019s planet"));
    const canvas = node("canvas", "", card, "planet");
    canvas.setAttribute(
      "aria-label",
      t("\u62D6\u52A8\u6216\u6309\u65B9\u5411\u952E\u65CB\u8F6C\u661F\u7403", "Drag or use arrows to rotate")
    );
    globe(canvas, profile.built, focus);
    const build = ["\u{1F333}", "\u{1F6F0}\uFE0F", "\u{1F3D9}\uFE0F"];
    const n = profile.built.reduce((a, b) => a + b, 0);
    node(
      "small",
      t(
        "\u62D6\u52A8\u661F\u7403\u65CB\u8F6C \xB7 \u541E\u566C\u7269\u4F53\u83B7\u53D6\u6750\u6599",
        "Drag to rotate \xB7 Swallow objects for materials"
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
          planet(i);
        }
      ).disabled = max || profile.stock[i] < cost;
    }
    btn(t("\u5916\u89C2\u56FE\u9274", "Skin collection") + " \xB7 " + n + "/18", skins);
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
    node(
      "p",
      region(w.level) + " \xB7 " + w.progress + (w.race ? " vs CPU " + w.opponent.count : "/" + (w.duel ? w.maxHP : w.goal))
    );
    node("small", rules[w.biome]);
    if (w.hunt)
      node(
        "small",
        t(
          "\u5012\u8BA1\u65F6\u7ED3\u675F\u65F6\u6536\u96C6\u81F3\u5C11 16 \u9897\u661F\u3002",
          "Have at least 16 stars when time runs out."
        )
      );
    for (const [i, v] of w.power.entries())
      if (v) node("small", skills[i] + " \xD7" + v);
    for (const i of w.links) node("small", "\u2726 " + links[i]);
    btn(t("\u7EE7\u7EED", "Resume"), resume, true);
    btn(
      t("\u753B\u8D28 \xB7 ", "Graphics \xB7 ") + (lite ? t("\u7701\u7535 2D", "Lite 2D") : t("\u81EA\u52A8", "Auto")),
      () => {
        lite = !lite;
        save("cosmos_lite", lite);
        if (!lite) initView();
        $("city").hidden = lite || !render;
        resize();
        draw(0);
        state = "run";
        pause();
      }
    ).id = "quality";
    btn(t("\u653E\u5F03\u672C\u5C40", "Abandon round"), menu);
  }
  $("pause").onclick = pause;
  var lite = !!read("cosmos_lite", false);
  function initView() {
    if (lite) {
      $("city").hidden = true;
      return;
    }
    if (!render && window.THREE) $("city").hidden = false;
    if (!render && !$("city").hidden && window.THREE)
      try {
        render = city($("city"));
      } catch {
        $("city").hidden = true;
      }
  }
  document.querySelector('script[src*="three.min.js"]')?.addEventListener("load", () => {
    if (state === "run") initView();
  });
  var coaching = false;
  var moved = false;
  function missionText() {
    const m = w.mission;
    if (!m) return "";
    const label = m.type === "combo" ? t("\u8FDE\u51FB\u7EAA\u5F55", "Best combo") : m.type === "dash" ? t("\u51B2\u523A\u541E\u566C", "Dash bites") : t("\u541E\u566C\u5EFA\u7B51", "Buildings");
    return (w.bonus ? "\u2713 " : "\u25C7 ") + label + " " + m.value + "/" + m.goal + "  \u2605 +" + m.reward;
  }
  function coach(x, y) {
    if (w.rank === 0) {
      const gem = w.objects.reduce(
        (best, o) => o.sink || o.k !== 0 ? best : !best || Math.hypot(o.x - w.x, o.z - w.z) < Math.hypot(best.x - w.x, best.z - w.z) ? o : best,
        null
      );
      if (gem) {
        const u = (gem.x - w.x) * zoom, v = (gem.z - w.z) * zoom * 0.8;
        const scale = Math.min(
          1,
          (x - 20) / Math.max(1, Math.abs(u)),
          (y - 20) / Math.max(1, Math.abs(v))
        );
        ctx.save();
        ctx.translate(x + u * scale, y + v * scale);
        ctx.beginPath();
        ctx.arc(
          0,
          0,
          15 + (reduced.matches ? 0 : 2 * Math.sin(w.elapsed * 5)),
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = "#102349";
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = "#fff68b";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }
      $("note").textContent = t("\u62D6\u52A8\u6216\u6309\u65B9\u5411\u952E \xB7 \u8FFD\u9EC4\u5708\u8FDB\u5316 ", "Drag or use arrows \xB7 Follow rings ") + w.count + "/8";
    } else if (w.rank === 1 && w.cool <= 0 && w.dashBites === 0) {
      $("note").textContent = t(
        "\u5BF9\u51C6\u4E00\u6392\u76EE\u6807\uFF0C\u70B9\u51B2\u523A\u6216\u6309\u7A7A\u683C",
        "Aim along a row. Tap Dash or Space."
      );
    }
  }
  function start(level2, daily2 = false, challenge = 0, race2 = false, hunt = false, expedition = "", vs = null) {
    match = vs;
    $("city").style.visibility = "visible";
    w = new World(
      level2,
      vs?.seed ?? (daily2 || hunt ? day() : level2 * 6079),
      daily2,
      race2,
      hunt
    );
    if (expedition) w.configure(expedition);
    if (w.advanced && !w.duel) {
      const deck = Number(params.get("deck"));
      w.shuffle(
        challenge ? Number.isSafeInteger(deck) && deck >= 0 && deck < 1e6 ? deck : 0 : Math.floor(Math.random() * 1e6)
      );
    }
    measured = false;
    runMillis = frames = 0;
    commands = [];
    tickBudget = 0;
    pendingBoost = 0;
    pendingSkill = -1;
    reel.length = 0;
    target = challenge;
    moved = false;
    coaching = level2 === 1 && !expedition && !race2 && !daily2 && !profile.stars[1] && !read("cosmos_coached", false);
    initView();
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
    event("game_start", { map_seed: w.seed, guided: +coaching });
    if (w.expedition) event("expedition_start");
    if (w.hunt && !match) event("hunt_start", { theme: festival(w.seed).theme });
    recordPlay();
    pop(470);
  }
  function finish() {
    if (match) {
      passResult(match);
      return;
    }
    const won = w.endless ? w.wave > 1 : w.race ? w.count > w.opponent.count : w.cleared;
    if (won && !w.expedition && !w.hunt && !w.race && !w.daily && w.level <= profile.level) {
      profile.stars[w.level] = true;
      profile.level = Math.max(profile.level, Math.min(150, w.level + 1));
    }
    if (w.daily) {
      profile.best = Math.max(
        w.score,
        profile.daily === w.seed ? profile.best : 0
      );
      profile.daily = w.seed;
    }
    const hadComet = profile.comet, hadEclipse = profile.eclipse;
    const extra = w.hunt && won && day() === w.seed ? rewardHunt(profile, w.seed) : 0;
    if (w.hunt)
      event("hunt_end", { stars: w.stars, first_win: +!!extra, success: +won });
    if (w.hunt && won) event("hunt_win");
    if (extra) event("hunt_first_win", { streak: profile.hunt.streak });
    const prior = available(profile);
    const oldDays = profile.voyage?.days || 0;
    logVoyage(profile, day(), w, moved);
    if (profile.voyage.days > oldDays)
      event("voyage_day", { active_days: profile.voyage.days });
    const points = record(profile, day(), w, won);
    if (w.daily) dailyRun = { day: w.seed, steps: commands };
    profile.plays++;
    const earned = settle(profile, day(), w.total, w.best, won);
    const gains = w.inventory.map(
      (v) => Math.floor(v * (1 + 0.5 * w.power[7] + (w.linked(7) ? 0.5 : 0)))
    );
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
    if (w.expedition) event("expedition_end", { wave: w.wave, success: +won });
    event("game_end", {
      score: w.score,
      items: w.total,
      wave: w.wave,
      links: w.links.length,
      ...w.race ? { cpu_items: w.opponent.count } : {},
      seconds: Math.round(w.elapsed),
      success: +won
    });
    dialog(
      "end",
      w.expedition ? trips[w.expedition] + (w.endless ? " \xB7 " + t("\u7B2C ", "Wave ") + w.wave : won ? " \u2713" : t(" \xB7 \u672A\u901A\u8FC7", " \xB7 Try again")) : w.hunt ? won ? t("\u8FFD\u661F\u6210\u529F", "Star hunt won") : t("\u8FFD\u661F\u7ED3\u675F", "Hunt complete") : w.race ? won ? t("\u7ADE\u901F\u83B7\u80DC", "Race won") : w.count === w.opponent.count ? t("\u5E73\u5C40", "Draw") : t("\u7535\u8111\u83B7\u80DC", "CPU wins") : won ? t("\u661F\u9645\u5F81\u670D\u8005", "World devoured") : t("\u65C5\u7A0B\u7ED3\u7B97", "Round complete")
    );
    if (window.WebGamesAds && !w.expedition && !w.hunt && !w.race) {
      card.append(window.WebGamesAds.rewardButton(t("看广告领取 25 份星尘", "Watch an ad for 25 star dust"), () => {
        profile.stock[0] += 25;
        persist();
        event("ad_reward_granted", { reward: 25, resource: "dust" });
      }));
    }
    node(
      "p",
      "\u2605 " + w.score + "  \xB7  " + w.progress + (w.race ? " vs CPU " + w.opponent.count : "/" + (w.duel ? w.maxHP : w.goal)) + "  \xB7  " + t("\u8FDE\u51FB ", "Combo ") + w.best
    );
    node("p", "\u{1F331} +" + gains[0] + "   \u2699\uFE0F +" + gains[1] + "   \u{1F3D9} +" + gains[2]);
    node("small", "+" + earned + " XP  \xB7  LV " + rank(profile.xp));
    node("small", t("\u8D5B\u5B63\u79EF\u5206 +", "Season points +") + points);
    const newSkins = available(profile).filter(
      (ok, i) => i >= 12 && ok && !prior[i]
    ).length;
    if (newSkins) {
      node(
        "small",
        t("\u65B0\u5916\u89C2 +", "New skins +") + newSkins + t(" \xB7 \u524D\u5F80\u56FE\u9274\u7A7F\u6234", " \xB7 Equip in Skins")
      );
      event("skin_earned", { amount: newSkins });
    }
    if (w.hunt) {
      if (extra) node("p", t("\u4ECA\u65E5\u9996\u80DC +", "First win +") + extra + " XP");
      if (day() !== w.seed)
        node(
          "small",
          t(
            "\u65E5\u671F\u5DF2\u66F4\u65B0\uFF0C\u672C\u5C40\u4E0D\u8BA1\u4ECA\u65E5\u9996\u80DC",
            "UTC day changed. Start a fresh hunt for today\u2019s reward."
          )
        );
      if (!hadComet && profile.comet)
        node("p", t("\u89E3\u9501\u6D41\u661F\u76AE\u80A4\uFF01", "Comet unlocked!"));
      if (!hadEclipse && profile.eclipse)
        node("p", t("\u89E3\u9501\u6708\u8680\u76AE\u80A4\uFF01", "Eclipse unlocked!"));
      btn(t("\u8D5B\u5B63\u8FDB\u5EA6", "Season progress"), huntLobby, true);
    }
    if (w.links.length)
      node(
        "small",
        "\u2726 " + w.links.map((i) => links[i].split(" \xB7 ")[0]).join(" + ")
      );
    if (w.endless) node("p", t("\u7D2F\u8BA1\u541E\u566C ", "Total bites ") + w.total);
    if (w.mission) node("small", missionText());
    if (target) event("challenge_result", { success: +(w.score > target) });
    if (target)
      node(
        "p",
        w.score > target ? t("\u6311\u6218\u6210\u529F", "Challenge won") : t("\u6311\u6218\u76EE\u6807 ", "Beat ") + target
      );
    if (!durable) node("small", t("\u5B58\u6863\u4E0D\u53EF\u7528", "Storage unavailable"));
    if (won && !w.expedition && !w.hunt && !w.race && !w.daily && w.level < 150 && profile.level > w.level)
      btn(t("\u4E0B\u4E00\u5173", "Next level"), () => start(w.level + 1), true);
    btn(t("\u518D\u73A9\u4E00\u6B21", "Replay"), () => {
      event("game_restart");
      if (w.expedition) {
        start(w.endless ? 1 : w.level, false, 0, false, false, w.expedition);
        return;
      }
      if (w.hunt) {
        if (w.seed !== day()) huntLobby();
        else start(w.level, false, 0, false, true);
        return;
      }
      start(w.level, w.daily, w.daily && w.seed !== day() ? 0 : target, w.race);
    });
    btn(t("\u7CBE\u5F69\u56DE\u653E", "Watch highlights"), playback).id = "highlights";
    btn(t("\u4FDD\u5B58\u6218\u7EE9\u6D77\u62A5", "Save score poster"), poster).id = "poster";
    if (w.score > 0 && !w.hunt && !w.expedition) {
      const link = new URL(location.href);
      link.hash = "";
      link.search = "";
      link.searchParams.set("via", "friend");
      link.searchParams.set("stage", String(w.level));
      if (w.advanced) link.searchParams.set("deck", String(w.deck));
      if (w.race) link.searchParams.set("race", "1");
      if (w.daily) link.searchParams.set("daily", String(w.seed));
      link.searchParams.set("beat", String(w.score));
      const text = region(w.level) + " \xB7 " + w.score + t(" \u5206\uFF0C\u6765\u8D85\u8D8A\u6211\uFF01", " points. Can you beat me?");
      if (navigator.share)
        btn(t("\u53D1\u8D77\u597D\u53CB\u6311\u6218", "Challenge a friend"), async () => {
          try {
            await navigator.share({
              title: t("\u541E\u566C\u5B87\u5B99", "Pocket Cosmos"),
              text,
              url: link.href
            });
            event("challenge_share");
          } catch (error) {
            if (error.name !== "AbortError")
              prompt(t("\u590D\u5236\u94FE\u63A5", "Copy link"), link.href);
          }
        }).id = "share";
      btn(t("\u590D\u5236\u6311\u6218\u94FE\u63A5", "Copy challenge link"), async () => {
        try {
          await navigator.clipboard.writeText(link.href);
          event("challenge_copy");
          node("small", t("\u5DF2\u590D\u5236", "Copied"));
        } catch {
          prompt(t("\u590D\u5236\u94FE\u63A5", "Copy link"), link.href);
        }
      }).id = "copyChallenge";
    }
    const row = node("div", "", card, "row");
    btn(t("\u5EFA\u8BBE\u661F\u7403", "Build planet"), () => planet(), false, row);
    btn(t("\u4EFB\u52A1", "Tasks"), tasks, false, row);
    btn(t("\u4E3B\u9875", "Home"), menu, false, row);
  }
  function resize() {
    width = field.clientWidth;
    height = field.clientHeight;
    const d = lite ? 1 : Math.min(1.6, devicePixelRatio);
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
    if (render && !lite)
      try {
        render(w, width, height, zoom, rings[profile.skin]);
      } catch {
        render = null;
        $("city").hidden = true;
      }
    if (!render || lite) {
      ctx.fillStyle = [
        "#418b80",
        "#353763",
        "#f5c880",
        "#a5d6f7",
        "#583d59",
        "#16758f",
        "#719447",
        "#42387d",
        "#393273",
        "#59204e",
        "#183f4e",
        "#30365d",
        "#163148",
        "#492556",
        "#632247"
      ][w.biome];
      ctx.fillRect(
        x - w.x * zoom,
        y - w.z * zoom * 0.8,
        1024 * zoom,
        1024 * zoom * 0.8
      );
      if (w.biome >= 2) {
        ctx.fillStyle = [
          "",
          "",
          "#199fc1",
          "#6aadda",
          w.erupting ? "#ff6332" : "#962f31",
          "#104867",
          "#ad8c42",
          "#704aff",
          "#181535",
          "#380f40",
          "#167c86",
          "#625caa",
          "#148575",
          "#7b54a7",
          "#d9656f"
        ][w.biome];
        for (let i = 0; i <= 8; i++) {
          ctx.fillRect(
            x + (128 * i - w.x - 7) * zoom,
            y - w.z * zoom * 0.8,
            14 * zoom,
            1024 * zoom * 0.8
          );
          ctx.fillRect(
            x - w.x * zoom,
            y + (128 * i - w.z - 7) * zoom * 0.8,
            1024 * zoom,
            14 * zoom * 0.8
          );
        }
      }
      for (const o of w.objects) {
        if (o.sink >= 1) continue;
        const pos = o.sink ? capture(o, w) : o, u = x + (pos.x - w.x) * zoom, v = y + (pos.z - w.z) * zoom * 0.8;
        if (u < -30 || u > width + 30 || v < -30 || v > height + 30) continue;
        ctx.font = Math.ceil((10 + o.k * 5) * zoom * (1 - o.sink)) + "px system-ui";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          [
            "\u2B50",
            [
              "\u{1F333}",
              "\u{1F332}",
              "\u{1F334}",
              "\u{1F384}",
              "\u{1F341}",
              "\u{1F420}",
              "\u{1F33F}",
              "\u26A1",
              "\u2604\uFE0F",
              "\u2728",
              "\u{1F48E}",
              "\u26A1",
              "\u{1F331}",
              "\u{1F300}",
              "\u{1F31F}"
            ][w.biome],
            w.biome >= 8 ? "\u{1F680}" : "\u{1F699}",
            w.biome >= 8 ? "\u{1F6F0}\uFE0F" : "\u{1F3E0}",
            [
              "\u{1F3E2}",
              "\u{1F3E2}",
              "\u{1F5FC}",
              "\u{1F48E}",
              "\u{1F30B}",
              "\u{1FAB8}",
              "\u{1F995}",
              "\u{1F6F8}",
              "\u{1FA90}",
              "\u2600\uFE0F",
              "\u{1F52E}",
              "\u{1F329}",
              "\u{1F30C}",
              "\u{1F32A}",
              "\u{1F307}"
            ][w.biome]
          ][o.k],
          u,
          v
        );
      }
    }
    ctx.save();
    if (w.race) {
      const bot = w.opponent, bx = x + (bot.x - w.x) * zoom, by = y + (bot.z - w.z) * zoom * 0.8, br = bot.radius * zoom;
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(1, 0.8);
      circle(0, 0, br * 1.1, "#ff576c");
      circle(0, 0, br, "#471334");
      for (const i of [-1, 1]) circle(i * br * 0.34, 0, br * 0.15, "#ffbd72");
      ctx.restore();
    }
    ctx.translate(x, y);
    aura(ctx, w, r, color, reduced.matches);
    const squeeze = reduced.matches ? 0 : Math.min(0.13, burst * 0.22);
    ctx.scale(1 + squeeze, 0.8 * (1 - squeeze));
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    circle(0, 0, r * 1.1, color);
    ctx.shadowBlur = 0;
    const core = ctx.createRadialGradient(-r * 0.25, -r * 0.52, 0, 0, 0, r);
    core.addColorStop(0, "#6742a2");
    core.addColorStop(0.53, "#271956");
    core.addColorStop(1, "#0b0826");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.fill();
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      const a = (reduced.matches ? 0 : w.elapsed * 3) + i * 2.09;
      ctx.arc(0, 0, r * 1.16, a, a + 1);
      ctx.stroke();
    }
    dress(ctx, profile.skin, r, color, reduced.matches ? 0 : w.elapsed);
    for (const i of [-1, 1]) {
      if (w.dash > 0 || w.elapsed % 4.3 < 0.11) {
        ctx.beginPath();
        ctx.moveTo(r * 0.2 * i, 0);
        ctx.lineTo(r * 0.36 * i, -r * 0.18);
        ctx.lineTo(r * 0.5 * i, 0);
        ctx.stroke();
      } else {
        circle(r * 0.33 * i, -0.1 * r, r * 0.185, "white");
        circle(
          r * 0.33 * i + w.vx * 5e-4 * r,
          -0.09 * r + w.vz * 5e-4 * r,
          r * 0.105,
          "#1a143b"
        );
      }
      if (w.dash <= 0)
        circle(r * 0.33 * i - 0.045 * r, -0.145 * r, r * 0.04, "white");
      circle(r * 0.52 * i, r * 0.18, r * 0.08, "#ff7e97");
    }
    ctx.beginPath();
    if (w.impact > 0) circle(0, r * 0.27, r * 0.18, "#ff92af");
    else ctx.arc(0, r * 0.1, r * (w.chain > 8 ? 0.32 : 0.17), 0, Math.PI);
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
    if (w.impact > 0 && !reduced.matches) {
      const strength = w.impact / 0.22;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = Math.min(1, strength * 2);
      for (let i = 0; i < 14; i++) {
        const a = 2.4 * i + strength, dist = r * 1.12 + (1 - strength) * (18 + i * 2);
        ctx.save();
        ctx.translate(Math.sin(a) * dist, Math.cos(a) * dist * 0.8);
        ctx.rotate(a + strength * 4);
        ctx.fillStyle = ["#ffd087", "#ff8769", "#a2f6ff"][i % 3];
        ctx.fillRect(-3, -2, 7, 4);
        ctx.restore();
      }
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
    if (w.race)
      circle(
        17 + w.opponent.x * 0.064,
        height - 83 + w.opponent.z * 0.064,
        4,
        "#ff546d"
      );
    spectacle(ctx, w, x, y, zoom, reduced.matches);
    const quota = w.duel ? w.maxHP : w.goal;
    $("count").textContent = (w.endless ? "\u221E " + w.wave + " \xB7 " : w.escape ? "\u2665" + w.hearts + " \xB7 " : w.hunt ? "\u2726 " : "\u25C9 ") + w.progress + (w.race ? "  CPU " + w.opponent.count : "/" + (w.duel ? w.maxHP : w.goal));
    $("clock").textContent = "\u23F1 " + Math.ceil(w.time);
    $("points").textContent = "\u2605 " + w.score;
    const bar = $("bar");
    bar.max = w.race ? Math.max(1, w.count + w.opponent.count) : quota;
    bar.value = w.progress;
    $("note").textContent = w.elapsed < 5 ? t("\u62D6\u52A8\u79FB\u52A8 \xB7 \u5148\u627E\u5F69\u8272\u661F\u5C18", "Drag to move \xB7 Eat colorful gems") : w.chain >= 3 ? "\u{1F525} \xD7" + w.chain + "    " + ["\u{1F333}", "\u{1F699}", "\u{1F3E0}", "\u{1F3E2}", "\u{1F30C}"][stageMark] : w.cleared ? t("\u76EE\u6807\u8FBE\u6210 \xB7 \u7EE7\u7EED\u51B2\u5206", "Goal reached \xB7 Keep scoring") : t("\u4E0B\u4E00\u76EE\u6807 ", "Next ") + ["\u{1F333}", "\u{1F699}", "\u{1F3E0}", "\u{1F3E2}", "\u{1F30C}"][[8, 13, 23, 40, Infinity].findIndex(
      (k) => k > w.radius + w.power[3] * 4
    )];
    const gap = target - w.score;
    const chase = target ? gap < 0 ? t("\u9886\u5148 ", "Ahead by ") + -gap : t("\u8D85\u8D8A\u8FD8\u9700 ", "To win +") + (gap + 1) : "";
    $("mission").textContent = [w.fighting ? "" : missionText(), chase].filter(Boolean).join(" \xB7 ");
    if (coaching && state === "run" && w.rank < 2) coach(x, y);
    if (w.race && w.elapsed < 5)
      $("note").textContent = t(
        "\u7EA2\u70B9\u662F\u5BF9\u624B \xB7 \u6BD4\u62FC\u541E\u566C\u6570\u91CF",
        "Red dot = CPU \xB7 Most items wins"
      );
    else if (w.biome >= 2 && w.elapsed < 6) $("note").textContent = rules[w.biome];
    else if (w.biome === 4 && w.erupting)
      $("note").textContent = w.heat > 0 ? t("\u51CF\u901F\uFF01\u7ACB\u5373\u51B2\u523A", "Slowed! Dash now") : rules[4];
    else if (w.biome === 2)
      $("note").textContent = (w.flow > 0 ? "\u{1F30A} \u2192" : "\u2190 \u{1F30A}") + "   \u{1F525} \xD7" + w.chain;
    else if (w.race && w.count >= w.goal)
      $("note").textContent = t(
        "\u51B2\u523A\u4E89\u593A\u5269\u4F59\u76EE\u6807",
        "Dash for the remaining items"
      );
    if (w.biome === 6 && w.elapsed > 6 && w.elapsed % 8 < 3)
      $("note").textContent = t("\u5F3A\u5F15\u529B\u7206\u53D1", "Magnet surge");
    if (w.biome === 9 && w.elapsed % 10 >= 6) $("note").textContent = rules[9];
    if (w.advanced && !w.expedition && w.count >= 700 && !w.fighting && !w.cleared)
      $("note").textContent = t(
        "\u5F15\u529B\u589E\u5F3A \xB7 \u626B\u6E05\u8FB9\u7F18",
        "Extra pull \xB7 Sweep the edges"
      );
    if (w.escape || w.endless || w.rift) {
      $("note").textContent = w.rift ? trips.rift + " \xB7 " + region(w.level) : w.escape ? t("\u907F\u5F00\u7EA2\u5708 \xB7 \u51B2\u523A\u514D\u4F24", "Dodge red zones \xB7 Dash to shield") : t("\u7B2C ", "Wave ") + w.wave + " \xB7 " + region(w.level);
      if (w.surge >= 0)
        $("mission").textContent = [
          t("\u5F15\u529B\u98CE\u66B4", "Gravity storm"),
          t("\u5F57\u661F\u52A0\u901F", "Comet speed"),
          t("\u53CC\u500D\u5F97\u5206", "Double score")
        ][w.surge] + " \xB7 " + Math.ceil(w.surgeEnd - w.elapsed) + "s";
    }
    if (w.fighting) {
      const b = w.boss, u = x + (b.x - w.x) * zoom, v = y + (b.z - w.z) * zoom * 0.8, size = 50 * zoom;
      guardian(ctx, u, v, size, w, reduced.matches);
      circle(17 + b.x * 0.064, height - 83 + b.z * 0.064, 5, "#ff6247");
      $("note").textContent = bosses[w.bossIndex] + (w.enraged ? " \u2161 " : " \u2160 ") + "\u2665".repeat(b.hp);
      $("mission").textContent = t(
        "\u51B2\u523A\u649E\u9996\u9886 \xB7 \u8FDC\u79BB\u7EA2\u5708",
        "Dash into the boss \xB7 Avoid red zones"
      );
    }
    if (w.hunt) {
      comet(ctx, w, x, y, zoom, reduced.matches);
      if (match)
        $("mission").textContent = match.first === void 0 ? "P1" : "P2 \xB7 P1 \u2605 " + match.first;
      const cycle = w.elapsed % 9;
      $("note").textContent = (w.cleared ? "\u2713 " : "") + (w.doubled ? t("\u7C89\u661F\u53CC\u500D ", "Pink stars \xD72 \xB7 ") : t("\u8FFD\u91D1\u661F \xB7 \u53CC\u500D\u5012\u8BA1\u65F6 ", "Follow \u2605 \xB7 Double in ")) + Math.ceil((w.doubled ? 9 : 6) - cycle) + "s";
      circle(
        17 + w.beacon.x * 0.064,
        height - 83 + w.beacon.z * 0.064,
        3,
        w.doubled ? "#ff80d7" : "#ffe667"
      );
    }
    $("bank").hidden = !w.endless && (!!w.expedition || w.hunt || w.race || w.daily || !w.cleared);
    $("dash").textContent = w.cool > 0 ? "\u26A1 " + Math.ceil(w.cool) : t("\u26A1 \u51B2\u523A", "\u26A1 Dash");
  }
  function sample() {
    const {
      x,
      z,
      vx,
      vz,
      dash,
      cool,
      elapsed,
      radius,
      count,
      time,
      score,
      impact,
      heat,
      chain
    } = w;
    return {
      x,
      z,
      vx,
      vz,
      dash,
      cool,
      elapsed,
      radius,
      count,
      time,
      score,
      impact,
      heat,
      chain,
      zoom,
      stageMark,
      stars: w.stars,
      beacon: { ...w.beacon },
      best: w.best,
      dashBites: w.dashBites,
      bonus: w.bonus,
      inventory: w.inventory.slice(),
      boss: { ...w.boss },
      hazard: { ...w.hazard },
      hearts: w.hearts,
      surge: w.surge,
      surgeEnd: w.surgeEnd,
      evolution: w.evolution,
      opponent: { ...w.opponent },
      power: w.power.slice(),
      sink: Float32Array.from(w.objects, (o) => o.sink)
    };
  }
  var reel = [];
  var leaveReplay = null;
  function playback() {
    if (state !== "end" || !reel.length) return;
    const final = w, oldZoom = zoom, oldMark = stageMark;
    w = Object.assign(Object.create(World.prototype), final, {
      objects: final.objects.map((o) => ({ ...o }))
    });
    state = "replay";
    panel.hidden = true;
    hud.hidden = false;
    burst = 0;
    const begin = performance.now();
    let index = 0;
    leaveReplay = () => {
      w = final;
      zoom = oldZoom;
      stageMark = oldMark;
      panel.hidden = false;
      hud.hidden = true;
      state = "end";
      leaveReplay = null;
      $("dash").textContent = t("\u26A1 \u51B2\u523A", "\u26A1 Dash");
    };
    const stopThisReplay = leaveReplay;
    function play(now) {
      if (leaveReplay !== stopThisReplay) return;
      const time = reel[0].elapsed + (now - begin) / 1e3;
      while (index + 1 < reel.length && reel[index + 1].elapsed <= time) index++;
      const f = reel[index];
      Object.assign(w, f);
      zoom = f.zoom;
      stageMark = f.stageMark;
      for (let i = 0; i < w.objects.length; i++) w.objects[i].sink = f.sink[i];
      draw(0);
      $("bank").hidden = true;
      $("dash").textContent = t("\u9000\u51FA\u56DE\u653E", "Exit replay");
      if (time > f.elapsed + 0.25 && index === reel.length - 1) stopThisReplay();
      else requestAnimationFrame(play);
    }
    requestAnimationFrame(play);
  }
  var commands = [];
  var tickBudget = 0;
  var pendingBoost = 0;
  var pendingSkill = -1;
  function boost() {
    if (w.cool <= 0) pop(150, "dash");
    if (w.daily) pendingBoost = 1;
    else w.boost();
  }
  var measured = false;
  var runMillis = 0;
  var frames = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (state !== "run") return;
    if (!measured && now > previous && !document.hidden) {
      runMillis += now - previous;
      frames++;
      if (runMillis >= 5e3) {
        measured = true;
        const fps = Math.round(frames * 1e3 / runMillis);
        event("frame_sample", { fps, renderer: lite || !render ? "2d" : "webgl" });
        if (fps < 30) event("frame_slow");
      }
    }
    const dt = limit((now - previous) / 1e3, 0, 0.1);
    previous = now;
    const key = (a, b) => +(keys.has(a) || keys.has(b));
    const x = dx + key("ArrowRight", "KeyD") - key("ArrowLeft", "KeyA"), z = dz + key("ArrowDown", "KeyS") - key("ArrowUp", "KeyW"), len = Math.max(1, Math.hypot(x, z));
    if (!moved && (x || z)) {
      moved = true;
      event("active_move", { seconds: Math.round(w.elapsed), guided: +coaching });
    }
    const oldStars = w.stars, oldBonus = w.bonus;
    const hp = w.boss.hp, before = w.count, oldScore = w.score;
    if (w.daily) {
      tickBudget += dt;
      while (tickBudget >= 1 / 30 && !w.done && !w.choices.length) {
        const u = Math.round(100 * x / len), v = Math.round(100 * z / len), d = Math.max(100, Math.hypot(u, v));
        commands.push([u, v, pendingBoost, pendingSkill]);
        if (pendingBoost) w.boost();
        pendingBoost = 0;
        pendingSkill = -1;
        w.step(1 / 30, u / d, v / d);
        tickBudget -= 1 / 30;
        if (commands.length === 1800) w.time = 0;
      }
    } else w.step(dt, x / len, z / len);
    if (w.stars > oldStars) pop(w.doubled ? 960 : 730, "evolve");
    if (w.bonus && !oldBonus) {
      event("mission_complete", { mission_type: w.mission?.type });
      pop(760, "evolve");
    }
    if (w.boss.hp < hp) {
      pop(110, "boss");
      event("guardian_hit", { remaining: w.boss.hp });
    }
    const kick = reduced.matches || lite ? 0 : w.impact * 11;
    $("space").style.transform = kick ? "translate(" + kick * Math.sin(now * 0.08) + "px," + kick * Math.cos(now * 0.06) + "px)" : "";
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
      const item = w.objects.find((o) => o.sink > 0 && o.sink < 2e-3 && !o.rival);
      pop(
        330 + Math.min(15, w.chain) * 27,
        ["gem", "wood", "metal", "crush", "crush"][item?.k ?? 0]
      );
    }
    draw(dt);
    if (!reel.length || w.elapsed - reel[reel.length - 1].elapsed >= 0.06 || w.done) {
      reel.push(sample());
      while (w.elapsed - reel[0].elapsed > 8) reel.shift();
    }
    if (w.endless && w.cleared) {
      event("wave_clear", { wave: w.wave });
      w = w.nextWave();
      reel.length = 0;
      burst = delta = stageMark = 0;
      pop(810, "evolve");
    } else if (w.done) finish();
    else if (w.choices.length) {
      dialog("pick", t("\u9009\u62E9\u8FDB\u5316", "Choose evolution"));
      node(
        "small",
        t("\u8FDB\u5316\u7B49\u7EA7 ", "Evolution ") + w.rank + " \xB7 " + t("\u8BA1\u65F6\u5DF2\u6682\u505C", "Clock paused")
      );
      for (const i of w.choices) {
        const pair = pairs.findIndex(
          (pair2) => pair2.includes(i) && !w.power[i] && pair2.some((k) => w.power[k])
        );
        const pick = btn(skills[i], () => {
          if (w.daily) pendingSkill = i;
          w.choose(i);
          if (pair >= 0) event("skill_combo", { combo_id: pair });
          if (coaching && w.rank === 1) {
            save("cosmos_coached", true);
            event("tutorial_complete", { seconds: Math.round(w.elapsed) });
          }
          event("skill_pick", { skill: i, seconds: Math.round(w.elapsed) });
          pop(940, "evolve");
          resume();
        });
        if (pair >= 0) {
          pick.className = "combo";
          node("small", "\u2726 " + links[pair], pick);
        }
      }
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
    const distance = Math.hypot(dx, dz);
    if (distance < 0.1) {
      dx = dz = 0;
      return;
    }
    if (distance > 1.7) {
      anchor[0] += 32 * dx * (1 - 1.7 / distance);
      anchor[1] += 32 * dz * (1 - 1.7 / distance);
    }
    const len = Math.max(1, distance);
    dx /= len;
    dz /= len;
  };
  field.onpointercancel = stop;
  field.onlostpointercapture = (e) => {
    if (touch === e.pointerId) stop();
  };
  $("bank").textContent = t("\u7ED3\u7B97", "Bank run");
  $("bank").onclick = () => {
    if (state === "run" && (w.endless || !w.expedition && !w.hunt && !w.race && !w.daily && w.cleared))
      finish();
  };
  $("dash").onclick = () => {
    if (leaveReplay) {
      leaveReplay();
      return;
    }
    if (state === "run") boost();
  };
  window.onkeydown = (e) => {
    if (e.code === "Escape") {
      if (leaveReplay) {
        leaveReplay();
        return;
      }
      if (state === "pause") resume();
      else pause();
      return;
    }
    if (state !== "run") return;
    if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
    if (e.code === "Space") boost();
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
  var race = params.has("race");
  if (Number.isInteger(level) && level >= 1 && level <= 150 && Number.isInteger(beat) && beat > 0 && beat < 1e7 && (!race || !daily && level % 10 === 1) && (!daily || Number(params.get("daily")) === day() && level === 11)) {
    dialog("challenge", t("\u597D\u53CB\u6311\u6218", "Friend challenge"));
    event("challenge_view", {
      level,
      mode: race ? "race" : daily ? "daily" : "tour"
    });
    node("p", region(level) + (race ? " \xB7 CPU" : " \xB7 " + level) + "   \u2605 " + beat);
    btn(
      t("\u63A5\u53D7\u6311\u6218", "Play challenge"),
      () => {
        if (daily && Number(params.get("daily")) !== day()) {
          location.reload();
          return;
        }
        event("challenge_accept", {
          level,
          mode: race ? "race" : daily ? "daily" : "tour"
        });
        start(level, daily, beat, race);
      },
      true
    );
    btn(t("\u4E3B\u9875", "Home"), menu);
  } else if (daily && level === 11 && Number.isInteger(Number(params.get("daily"))) && Number(params.get("daily")) > 0 && Number(params.get("daily")) < day() && Number.isInteger(beat) && beat < 1e7 && beat > 0 && !race) {
    dialog("expired", t("\u6BCF\u65E5\u6311\u6218\u5DF2\u8FC7\u671F", "Daily challenge expired"));
    node(
      "p",
      t(
        "\u4ECA\u65E5\u5730\u56FE\u5DF2\u66F4\u65B0\uFF0C\u65E7\u6210\u7EE9\u4E0D\u53C2\u4E0E\u6BD4\u8F83\u3002",
        "A new map is ready. Yesterday\u2019s score won\u2019t be compared."
      )
    );
    btn(t("\u73A9\u4ECA\u65E5\u5730\u56FE", "Play today\u2019s map"), () => start(11, true), true);
    btn(t("\u4E3B\u9875", "Home"), menu);
  } else if ((channel === "atlas" || channel === "clips") && Number.isInteger(level) && level >= 1 && level <= 141 && level % 10 === 1) {
    dialog("preview", region(level));
    node("p", rules[(level - 1) / 10]);
    node(
      "small",
      t("90 \u79D2\u5185\u6BD4\u7535\u8111\u541E\u566C\u66F4\u591A\u76EE\u6807\u3002", "Eat more than the CPU in 90 seconds.")
    );
    btn(t("\u5F00\u59CB\u7ADE\u901F", "Start race"), () => start(level, false, 0, true), true);
    btn(t("\u4E3B\u9875", "Home"), menu);
  } else if (params.get("event") === "rifts") rifts();
  else if (params.get("event") === "expeditions") arcade();
  else if (params.get("event") === "skills") book();
  else if (params.get("event") === "local") localLobby();
  else if (params.get("event") === "hunt") huntLobby();
  else menu();
  var readyMs = Math.round(performance.now());
  event("menu_ready", { ready_ms: readyMs });
  if (readyMs > 2500) event("menu_slow");
  requestAnimationFrame(frame);
  window.addEventListener("storage", (e) => {
    if (e.key === "wg_cosmos-v1" && e.newValue) {
      Object.assign(profile, read("cosmos-v1", {}));
      if (state === "festival") huntLobby();
      if (state === "tasks") tasks();
      if (state === "menu") menu();
      if (state === "planet") planet();
      if (state === "skins") skins();
    }
  });
})();
