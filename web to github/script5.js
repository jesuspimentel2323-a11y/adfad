function analizarPassword() {
  const pass = document.getElementById("password").value;
  const info = document.getElementById("info");
  const barra = document.getElementById("barra");
  info.innerHTML = "";
  if (!pass) return;

  // ---------- CHARSET ----------
  let charset = 0;
  if (/[a-z]/.test(pass)) charset += 26;
  if (/[A-Z]/.test(pass)) charset += 26;
  if (/[0-9]/.test(pass)) charset += 10;
  if (/[^A-Za-z0-9]/.test(pass)) charset += 32;

  // ---------- ENTROPÍA ----------
  const entropia = Math.log2(Math.pow(charset, pass.length));

  // ---------- HASH SPEEDS (ataque estimado) ----------
  const hashes = {
    "MD5": 1e11,
    "SHA-256": 5e10,
    "bcrypt": 100,
    "Argon2": 10
  };

  // ---------- TIEMPO EXACTO ----------
  function tiempoExacto(seg) {
    if (seg < 1) return "< 1s";
    const a = Math.floor(seg / 31536000); seg %= 31536000;
    const d = Math.floor(seg / 86400); seg %= 86400;
    const h = Math.floor(seg / 3600); seg %= 3600;
    const m = Math.floor(seg / 60);
    const s = Math.floor(seg % 60);
    let r = [];
    if (a) r.push(`${a}a`);
    if (d) r.push(`${d}d`);
    if (h) r.push(`${h}h`);
    if (m) r.push(`${m}m`);
    if (s) r.push(`${s}s`);
    return r.join(" ");
  }

  const combinaciones = Math.pow(charset, pass.length);

  let tiempos = "";
  for (let h in hashes) {
    const segundos = combinaciones / hashes[h];
    tiempos += `<li>🔐 ${h}: ${tiempoExacto(segundos)}</li>`;
  }

  // ---------- PATRONES DÉBILES ----------
  let warnings = [];
  if (/123|abc|qwerty|password|admin|letmein/i.test(pass))
    warnings.push("Patrón común / diccionario");
  if (/^(.)\1+$/.test(pass))
    warnings.push("Repetición de un solo carácter");
  if (/(19|20)\d{2}/.test(pass))
    warnings.push("Año detectable");
  if (!/[^A-Za-z0-9]/.test(pass))
    warnings.push("Sin símbolos");
  if (pass.length < 10)
    warnings.push("Longitud baja");

  // ---------- SCORE ----------
  let score = Math.min(100, Math.floor(entropia * 2.5));
  score -= warnings.length * 12;
  score = Math.max(0, score);

  barra.style.width = score + "%";
  barra.style.background =
    score < 30 ? "#ff3b3b" :
    score < 60 ? "#ffb300" :
    score < 80 ? "#4caf50" :
    "#00e676";

  let nivel =
    score < 30 ? "❌ Muy débil" :
    score < 60 ? "⚠️ Media" :
    score < 80 ? "✅ Fuerte" :
    "🟢 Extremadamente fuerte";

  // ---------- SUGERENCIAS ----------
  let tips = [];
  if (pass.length < 14) tips.push("Aumenta la longitud (14+)");
  if (!/[^A-Za-z0-9]/.test(pass)) tips.push("Añade símbolos");
  if (!/[A-Z]/.test(pass)) tips.push("Añade mayúsculas");
  if (!/[0-9]/.test(pass)) tips.push("Añade números");
  if (!tips.length) tips.push("Contraseña bien construida");

  // ---------- OUTPUT ----------
  info.innerHTML = `
    <li>🔢 Longitud: ${pass.length}</li>
    <li>🧩 Charset: ${charset}</li>
    <li>📐 Entropía: ${entropia.toFixed(2)} bits</li>
    <li>📊 Score: ${score}/100</li>
    <li>💪 Nivel: ${nivel}</li>

    <li>⏳ Tiempo estimado de crack (según hash):</li>
    <ul>${tiempos}</ul>

    ${
      warnings.length
        ? `<li>⚠️ Debilidades detectadas:<ul>${warnings.map(w => `<li>• ${w}</li>`).join("")}</ul></li>`
        : `<li>✅ No se detectan patrones débiles</li>`
    }

    <li>🧠 Recomendaciones:<ul>${tips.map(t => `<li>• ${t}</li>`).join("")}</ul></li>

    <li style="opacity:.6">Análisis educativo basado en fuerza bruta y hashes reales</li>
  `;
}