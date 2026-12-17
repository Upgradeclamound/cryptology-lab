(function () {
  "use strict";

  const M = window.CryptoMath;
  const DATA = window.CRYPTO_TASKS_DATA;
  const REPORT_PAGES = window.REPORT_PAGES || {};
  const BACKEND = window.REVIEW_BACKEND || {};
  const taskById = new Map(DATA.map(t => [t.id, t]));

  const STORAGE_KEY = "mok_teacher_review_v1";

  const parseIntStrict = (raw, label) => {
    const s = String(raw).trim();
    if (!/^-?\d+$/.test(s)) throw new Error(`Поле «${label}» должно быть целым числом.`);
    const v = Number(s);
    if (!Number.isSafeInteger(v)) throw new Error(`Число в поле «${label}» слишком велико.`);
    return v;
  };
  const parseIntList = (raw, label) => {
    const parts = String(raw).split(/[\s,;]+/).filter(Boolean);
    if (!parts.length) throw new Error(`Задайте коэффициенты в поле «${label}».`);
    return parts.map(p => parseIntStrict(p, label));
  };
  const parsePairs = raw => {
    const lines = String(raw).split(/[;\n]+/).map(s => s.trim()).filter(Boolean);
    if (!lines.length) throw new Error("Укажите хотя бы одну пару «остаток, модуль».");
    return lines.map((line, i) => {
      const nums = line.split(/[\s,]+/).filter(Boolean);
      if (nums.length !== 2) throw new Error(`Строка ${i + 1}: ожидаются два числа «остаток, модуль».`);
      return [parseIntStrict(nums[0], "остаток"), parseIntStrict(nums[1], "модуль")];
    });
  };
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const setStr = arr => `{${arr.join(", ")}}`;
  const ptStr = pt => (pt === null ? "O" : `(${pt[0]}, ${pt[1]})`);

  // Состояние проверки преподавателя (хранится локально до явной отправки по кнопке)
  function loadReviewState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (parsed && typeof parsed === "object" && parsed.tasks) return parsed;
    } catch {}
    return { tasks: {}, reviewerName: "", generalNote: "", sent: false, sentAt: null, dirty: false };
  }
  const reviewState = loadReviewState();
  function saveReviewLocal() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(reviewState)); } catch {}
  }
  function getTaskReview(id) {
    if (!reviewState.tasks[id]) reviewState.tasks[id] = { status: null, comment: "", showNote: false };
    return reviewState.tasks[id];
  }
  function markDirty() {
    reviewState.dirty = true;
    reviewState.sent = false;
    saveReviewLocal();
    updateGlobalReviewUI();
  }

  // Описание полей ввода и примеров для всех 17 заданий
  const SPECS = {
    1: {
      fields: [
        { name: "a", label: "Число a", value: "252" },
        { name: "b", label: "Число b", value: "198" },
      ],
      presets: [
        { label: "(252, 198)", values: { a: "252", b: "198" } },
        { label: "(−30, 18)", values: { a: "-30", b: "18" } },
      ],
      run(v) {
        const a = parseIntStrict(v.a, "a"), b = parseIntStrict(v.b, "b");
        const r = M.extendedGcd(a, b);
        const check = a * r.x + b * r.y;
        const trace = r.steps.map((s, i) => `${i + 1}. ${s.prev} = ${s.q} · ${s.curr} + ${s.r}`).join("\n");
        return {
          metrics: [["НОД(a, b)", r.d], ["x", r.x], ["y", r.y]],
          blocks: [
            { title: "Проверка соотношения Безу", text: `(${a}) · (${r.x}) + (${b}) · (${r.y}) = ${check}` },
            { title: "Шаги деления с остатком", text: trace || "Один из аргументов равен нулю." },
          ],
        };
      },
    },
    2: {
      fields: [{ name: "n", label: "Граница n (≤ 20000)", value: "30" }],
      presets: [
        { label: "n = 30", values: { n: "30" } },
        { label: "n = 11", values: { n: "11" } },
        { label: "n = 100", values: { n: "100" } },
      ],
      run(v) {
        const n = parseIntStrict(v.n, "n");
        if (n < 0 || n > 20000) throw new Error("Укажите границу 0 ≤ n ≤ 20000.");
        const e = M.eratosthenes(n), a = M.atkin(n);
        const same = e.length === a.length && e.every((x, i) => x === a[i]);
        return {
          metrics: [["Простых чисел", e.length], ["Макс. простое", e.length ? e[e.length - 1] : "нет"], ["Совпадение", same ? "Да" : "Нет"]],
          blocks: [
            { title: "Решето Эратосфена", text: e.join(", ") || "Пустое множество" },
            { title: "Решето Аткина", text: a.join(", ") || "Пустое множество" },
          ],
        };
      },
    },
    3: {
      fields: [{ name: "n", label: "Натуральное n (≥ 1)", value: "360" }],
      presets: [
        { label: "n = 360", values: { n: "360" } },
        { label: "n = 91", values: { n: "91" } },
        { label: "1022117", values: { n: "1022117" } },
      ],
      run(v) {
        const n = parseIntStrict(v.n, "n");
        if (n < 1 || n > 1e12) throw new Error("Требуется 1 ≤ n ≤ 10¹².");
        const t = M.factorize(n, "trial"), f = M.factorize(n, "fermat"), p = M.factorize(n, "pollard");
        const prod = t.reduce((acc, x) => acc * x, 1);
        return {
          metrics: [["Канонический вид", M.canonicalText(t)], ["Множителей", t.length], ["Проверка", `${prod} = ${n}`]],
          blocks: [{
            title: "Три алгоритма факторизации",
            text: `Пробные деления: ${M.canonicalText(t)}\nМетод Ферма:     ${M.canonicalText(f)}\nρ-метод Полларда: ${M.canonicalText(p)}`,
          }],
        };
      },
    },
    4: {
      fields: [{ name: "m", label: "Модуль m (≥ 1)", value: "36" }],
      presets: [
        { label: "m = 36", values: { m: "36" } },
        { label: "m = 13", values: { m: "13" } },
        { label: "m = 100", values: { m: "100" } },
      ],
      run(v) {
        const m = parseIntStrict(v.m, "m");
        if (m < 1 || m > 1e10) throw new Error("Требуется 1 ≤ m ≤ 10¹⁰.");
        const { value, primes } = M.totient(m);
        const formula = primes.length ? `${m} · ` + primes.map(p => `(1 − 1/${p})`).join(" · ") + ` = ${value}` : "φ(1) = 1";
        return {
          metrics: [[`φ(${m})`, value], ["Простые делители", primes.length ? setStr(primes) : "∅"]],
          blocks: [{ title: "Формула Эйлера", text: formula }],
        };
      },
    },
    5: {
      fields: [
        { name: "a", label: "Элемент a", value: "7" },
        { name: "m", label: "Модуль m (≥ 2)", value: "26" },
      ],
      presets: [
        { label: "7⁻¹ mod 26", values: { a: "7", m: "26" } },
        { label: "6⁻¹ mod 15", values: { a: "6", m: "15" } },
      ],
      run(v) {
        const a = parseIntStrict(v.a, "a"), m = parseIntStrict(v.m, "m");
        const inv = M.inverseMod(a, m), g = M.extendedGcd(a, m);
        return {
          metrics: [["НОД(a, m)", g.d], ["Обратный", inv === null ? "Нет" : inv]],
          blocks: [{
            title: "Проверка",
            text: inv === null
              ? `НОД(${a}, ${m}) = ${g.d} ≠ 1 — обратного элемента не существует.`
              : `(${a} · ${inv}) mod ${m} = ${M.mod(a * inv, m)}   (${a}·(${g.x}) + ${m}·(${g.y}) = 1)`,
          }],
        };
      },
    },
    6: {
      fields: [
        { name: "a", label: "a", value: "6" },
        { name: "b", label: "b", value: "8" },
        { name: "m", label: "m (≥ 2)", value: "14" },
      ],
      presets: [
        { label: "4x ≡ 3 (mod 7)", values: { a: "4", b: "3", m: "7" } },
        { label: "6x ≡ 8 (mod 14)", values: { a: "6", b: "8", m: "14" } },
        { label: "6x ≡ 5 (mod 14)", values: { a: "6", b: "5", m: "14" } },
      ],
      run(v) {
        const a = parseIntStrict(v.a, "a"), b = parseIntStrict(v.b, "b"), m = parseIntStrict(v.m, "m");
        const res = M.linearCongruence(a, b, m);
        return {
          metrics: [["НОД(a, m)", res.d], ["Корней", res.roots.length], ["Решения x", res.roots.length ? setStr(res.roots) : "Нет"]],
          blocks: [{
            title: "Проверка подстановкой",
            text: res.roots.length
              ? res.roots.map(x => `${a}·${x} mod ${m} = ${M.mod(a * x, m)} ≡ ${M.mod(b, m)}`).join("\n")
              : `d = ${res.d} не делит b = ${b}, сравнение неразрешимо.`,
          }],
        };
      },
    },
    7: {
      fields: [{ name: "pairs", label: "Пары «остаток, модуль» (через ;)", value: "2, 3; 3, 5; 2, 7" }],
      presets: [
        { label: "(2,3), (3,5), (2,7)", values: { pairs: "2, 3; 3, 5; 2, 7" } },
        { label: "(2,6), (5,9)", values: { pairs: "2, 6; 5, 9" } },
        { label: "(1,4), (2,6)", values: { pairs: "1, 4; 2, 6" } },
      ],
      run(v) {
        const pairs = parsePairs(v.pairs);
        const res = M.chineseRemainders(pairs);
        if (!res) {
          return {
            metrics: [["Статус", "Несовместна"]],
            blocks: [{ title: "Причина", text: "Для одной из пар разность остатков не делится на НОД модулей." }],
          };
        }
        return {
          metrics: [["Решение x", res.residue], ["Модуль НОК", res.modulus]],
          blocks: [
            { title: "Итоговое сравнение", text: `x ≡ ${res.residue} (mod ${res.modulus})` },
            { title: "Проверка остатков", text: pairs.map(([r, m]) => `${res.residue} mod ${m} = ${res.residue % m} (нужно ${M.mod(r, m)})`).join("\n") },
          ],
        };
      },
    },
    8: {
      fields: [
        { name: "a", label: "Основание a", value: "3" },
        { name: "k", label: "Показатель k", value: "13" },
        { name: "m", label: "Модуль m", value: "17" },
      ],
      presets: [
        { label: "3¹³ mod 17", values: { a: "3", k: "13", m: "17" } },
        { label: "6⁵ mod 14", values: { a: "6", k: "5", m: "14" } },
      ],
      run(v) {
        const a = parseIntStrict(v.a, "a"), k = parseIntStrict(v.k, "k"), m = parseIntStrict(v.m, "m");
        const val = M.powerMod(a, k, m);
        return {
          metrics: [[`${a}^${k} mod ${m}`, val], ["Двоичное k", k.toString(2)], ["Модуль", M.isPrime(m) ? "Простое" : "Составное"]],
          blocks: [{ title: "Итог", text: `${a}^${k} ≡ ${val} (mod ${m})` }],
        };
      },
    },
    9: {
      fields: [{ name: "m", label: "Модуль m (2..200)", value: "9" }],
      presets: [
        { label: "m = 9", values: { m: "9" } },
        { label: "m = 8", values: { m: "8" } },
        { label: "m = 14", values: { m: "14" } },
      ],
      run(v) {
        const m = parseIntStrict(v.m, "m");
        if (m < 2 || m > 200) throw new Error("Укажите модуль 2 ≤ m ≤ 200.");
        const { root, residues, phi } = M.reducedResidues(m);
        return {
          metrics: [["φ(m)", phi], ["Первообразный корень", root === null ? "Нет" : root]],
          blocks: [{ title: "Приведённая система вычетов U(m)", text: setStr(residues) }],
        };
      },
    },
    10: {
      fields: [
        { name: "kind", label: "Тип", type: "select", value: "exponential", options: [["power", "Степенное: x^k ≡ b"], ["exponential", "Показательное: a^k ≡ b"]] },
        { name: "param", label: "k или a", value: "2" },
        { name: "b", label: "b", value: "4" },
        { name: "m", label: "m (2..500)", value: "7" },
      ],
      presets: [
        { label: "x² ≡ 1 (mod 8)", values: { kind: "power", param: "2", b: "1", m: "8" } },
        { label: "2^k ≡ 4 (mod 7)", values: { kind: "exponential", param: "2", b: "4", m: "7" } },
        { label: "2^k ≡ 2 (mod 8)", values: { kind: "exponential", param: "2", b: "2", m: "8" } },
      ],
      run(v) {
        const p = parseIntStrict(v.param, "k / a"), b = parseIntStrict(v.b, "b"), m = parseIntStrict(v.m, "m");
        if (m < 2 || m > 500) throw new Error("Укажите модуль 2 ≤ m ≤ 500.");
        if (v.kind === "power") {
          const roots = M.powerCongruence(p, b, m);
          return {
            metrics: [["Сравнение", `x^${p} ≡ ${b} (mod ${m})`], ["Корни x", roots.length ? setStr(roots) : "Нет"]],
            blocks: [{ title: "Перебор вычетов", text: roots.length ? `Найдено корней: ${roots.length}` : "Решений нет." }],
          };
        }
        const res = M.exponentialCongruence(p, b, m);
        const ans = !res.found ? "Решений нет" : (res.period ? `k = ${res.first} + ${res.period}t, t ≥ 0` : `k = ${res.first}`);
        return {
          metrics: [["Сравнение", `${p}^k ≡ ${b} (mod ${m})`], ["Решение", ans], ["Предпериод / цикл", `${res.cycleStart} / ${res.cycleLen}`]],
          blocks: [{ title: `Орбита степеней ${p}^k mod ${m}`, text: res.orbit.map((x, i) => `${i}: ${x}`).join("   ") }],
        };
      },
    },
    11: {
      fields: [
        { name: "a", label: "a", value: "2" },
        { name: "p", label: "Простое p", value: "11" },
        { name: "n", label: "Нечётное n", value: "15" },
      ],
      presets: [
        { label: "a=2, p=11, n=15", values: { a: "2", p: "11", n: "15" } },
        { label: "a=6, p=7, n=9", values: { a: "6", p: "7", n: "9" } },
      ],
      run(v) {
        const a = parseIntStrict(v.a, "a"), p = parseIntStrict(v.p, "p"), n = parseIntStrict(v.n, "n");
        const leg = M.legendre(a, p), jac = M.jacobi(a, n), factors = M.trialFactors(n);
        return {
          metrics: [[`Лежандр (${a}/${p})`, leg], [`Якоби (${a}/${n})`, jac]],
          blocks: [{
            title: "Интерпретация",
            text: `По p = ${p}: ${leg === 0 ? "делится на p" : leg === 1 ? "квадратичный вычет" : "квадратичный невычет"}.\nПо n = ${n} = ${M.canonicalText(factors)}: символ Якоби = ${jac}.`,
          }],
        };
      },
    },
    12: {
      fields: [{ name: "m", label: "Модуль m (2..60)", value: "8" }],
      presets: [
        { label: "m = 8", values: { m: "8" } },
        { label: "m = 5", values: { m: "5" } },
        { label: "m = 10", values: { m: "10" } },
        { label: "m = 11", values: { m: "11" } },
      ],
      run(v) {
        const m = parseIntStrict(v.m, "m");
        if (m < 2 || m > 60) throw new Error("Укажите модуль 2 ≤ m ≤ 60.");
        const add = M.elementOrders(m, false), mul = M.elementOrders(m, true);
        return {
          metrics: [[`|Z_${m}+|`, add.length], [`|Z_${m}*|`, mul.length]],
          blocks: [
            { title: `Z_${m}+ (элемент → порядок)`, text: add.map(([a, d]) => `${a} → ${d}`).join(",   ") },
            { title: `Z_${m}* (элемент → порядок)`, text: mul.map(([a, d]) => `${a} → ${d}`).join(",   ") },
          ],
        };
      },
    },
    13: {
      fields: [
        { name: "m", label: "Модуль m (2..36)", value: "8" },
        { name: "op", label: "Операция", type: "select", value: "*", options: [["+", "Zm+"], ["*", "Zm*"]] },
      ],
      presets: [
        { label: "Z₆+", values: { m: "6", op: "+" } },
        { label: "Z₈*", values: { m: "8", op: "*" } },
        { label: "Z₁₂*", values: { m: "12", op: "*" } },
      ],
      run(v) {
        const m = parseIntStrict(v.m, "m");
        if (m < 2 || m > 36) throw new Error("Укажите 2 ≤ m ≤ 36.");
        const decomp = M.groupDecomposition(m, v.op === "*");
        return {
          metrics: [["Группа", `Z_${m}${v.op}`], ["Подгрупп", decomp.length]],
          blocks: [{
            title: "Подгруппы H и смежные классы",
            text: decomp.map(item => `H = ${setStr(item.subgroup)} (индекс ${item.cosets.length})\n  ${item.cosets.map(setStr).join(" | ")}`).join("\n\n"),
          }],
        };
      },
    },
    14: {
      fields: [
        { name: "p", label: "Поле", type: "select", value: "2", options: [["2", "GF(2)"], ["3", "GF(3)"], ["5", "GF(5)"], ["7", "GF(7)"]] },
        { name: "f", label: "f(x) (от младшей)", value: "1, 0, 0, 1" },
        { name: "g", label: "g(x) (от младшей)", value: "1, 0, 1" },
      ],
      presets: [
        { label: "GF(2): x³+1, x²+1", values: { p: "2", f: "1, 0, 0, 1", g: "1, 0, 1" } },
        { label: "GF(3): x²+1, x+1", values: { p: "3", f: "1, 0, 1", g: "1, 1" } },
      ],
      run(v) {
        const p = parseIntStrict(v.p, "p"), f = parseIntList(v.f, "f(x)"), g = parseIntList(v.g, "g(x)");
        const res = M.polyExtendedGcd(f, g, p);
        const check = M.polyAdd(M.polyMul(res.u, M.polyNorm(f, p), p), M.polyMul(res.v, M.polyNorm(g, p), p), p);
        return {
          metrics: [["НОД", M.polyText(res.d)], ["u(x)", M.polyText(res.u)], ["v(x)", M.polyText(res.v)]],
          blocks: [{ title: `Проверка в GF(${p})[X]`, text: `f = ${M.polyText(M.polyNorm(f, p))}\ng = ${M.polyText(M.polyNorm(g, p))}\nu·f + v·g = ${M.polyText(check)}` }],
        };
      },
    },
    15: {
      fields: [
        { name: "p", label: "Поле", type: "select", value: "2", options: [["2", "GF(2)"], ["3", "GF(3)"], ["5", "GF(5)"], ["7", "GF(7)"]] },
        { name: "g", label: "Неприводимый g(x)", value: "1, 1, 1" },
      ],
      presets: [
        { label: "GF(4), x²+x+1", values: { p: "2", g: "1, 1, 1" } },
        { label: "GF(9), x²+1", values: { p: "3", g: "1, 0, 1" } },
        { label: "GF(8), x³+x+1", values: { p: "2", g: "1, 1, 0, 1" } },
      ],
      run(v) {
        const p = parseIntStrict(v.p, "p"), g = parseIntList(v.g, "g(x)");
        const f = M.polynomialFieldCayley(p, g);
        const makeTableHtml = (sym, elems, rows) => {
          let h = `<div class="table-scroll"><table class="math-table mono"><thead><tr><th>${sym}</th>`;
          for (const e of elems) h += `<th>${esc(M.polyText(e))}</th>`;
          h += `</tr></thead><tbody>`;
          rows.forEach((row, i) => {
            h += `<tr><th>${esc(M.polyText(elems[i]))}</th>`;
            row.forEach(cell => { h += `<td>${esc(M.polyText(cell))}</td>`; });
            h += `</tr>`;
          });
          return h + `</tbody></table></div>`;
        };
        return {
          metrics: [["Поле", `GF(${f.size})`], ["g(x)", M.polyText(f.g)], ["|F+| / |F*|", `${f.size} / ${f.size - 1}`]],
          blocks: [
            { title: "Таблица Кэли F+", html: makeTableHtml("+", f.elements, f.addTable) },
            { title: "Таблица Кэли F*", html: makeTableHtml("×", f.units, f.mulTable) },
          ],
        };
      },
    },
    16: {
      fields: [
        { name: "p", label: "p > 3", value: "5" },
        { name: "a", label: "a", value: "1" },
        { name: "b", label: "b", value: "1" },
        { name: "px", label: "P_x", value: "0" },
        { name: "py", label: "P_y", value: "1" },
        { name: "r", label: "r", value: "2" },
      ],
      presets: [
        { label: "GF(5), P=(0,1), r=2", values: { p: "5", a: "1", b: "1", px: "0", py: "1", r: "2" } },
        { label: "GF(7), P=(1,2), r=3", values: { p: "7", a: "0", b: "3", px: "1", py: "2", r: "3" } },
        { label: "GF(23), P=(1,7), r=2", values: { p: "23", a: "1", b: "1", px: "1", py: "7", r: "2" } },
      ],
      run(v) {
        const p = parseIntStrict(v.p, "p");
        if (p > 251) throw new Error("Укажите простое p ≤ 251.");
        const a = parseIntStrict(v.a, "a"), b = parseIntStrict(v.b, "b");
        const px = parseIntStrict(v.px, "Px"), py = parseIntStrict(v.py, "Py");
        const r = parseIntStrict(v.r, "r");
        if (r > 12) throw new Error("Укажите 1 ≤ r ≤ 12.");
        const res = M.curveAnalyze(p, a, b, [px, py], r);
        const blocks = [
          { title: `Точки кривой E(GF(${p}))`, text: res.points.map(ptStr).join(", ") },
          {
            title: "След Фробениуса (теорема Вейля и граница Хассе)",
            text: `t = ${p} + 1 − ${res.curveOrder} = ${res.trace}  (|t| ≤ ${(2 * Math.sqrt(p)).toFixed(2)})\n${res.traces.map((val, idx) => `s_${idx}=${val}`).join(", ")}\n#E(GF(${p}^${r})) = ${p}^${r} + 1 − (${res.sr}) = ${res.extOrder}`,
          },
        ];
        if (p <= 19) {
          const ptsSet = new Set(res.points.filter(Boolean).map(([x, y]) => `${x},${y}`));
          let h = `<div class="table-scroll"><table class="math-table mono"><thead><tr><th>y \\ x</th>`;
          for (let x = 0; x < p; x++) h += `<th>${x}</th>`;
          h += `</tr></thead><tbody>`;
          for (let y = p - 1; y >= 0; y--) {
            h += `<tr><th>${y}</th>`;
            for (let x = 0; x < p; x++) {
              const isP = x === px && y === py;
              h += `<td class="${isP ? "mark-p" : ""}">${isP ? "P" : ptsSet.has(`${x},${y}`) ? "×" : ""}</td>`;
            }
            h += `</tr>`;
          }
          blocks.push({ title: `Сетка точек над GF(${p})`, html: h + `</tbody></table></div>` });
        }
        return {
          metrics: [[`#E(GF(${p}))`, res.curveOrder], [`ord(P)`, res.ptOrder], [`#E(GF(${p}^${r}))`, res.extOrder]],
          blocks,
        };
      },
    },
    17: {
      fields: [
        { name: "a", label: "a", value: "5" },
        { name: "c", label: "c", value: "1" },
        { name: "m", label: "m (2..256)", value: "16" },
        { name: "seed", label: "X₀", value: "0" },
      ],
      presets: [
        { label: "a=5, c=1, m=16 (макс.)", values: { a: "5", c: "1", m: "16", seed: "0" } },
        { label: "a=2, c=1, m=8 (вырожд.)", values: { a: "2", c: "1", m: "8", seed: "0" } },
      ],
      run(v) {
        const a = parseIntStrict(v.a, "a"), c = parseIntStrict(v.c, "c");
        const m = parseIntStrict(v.m, "m"), seed = parseIntStrict(v.seed, "X₀");
        if (m < 2 || m > 256) throw new Error("Укажите 2 ≤ m ≤ 256.");
        const res = M.lcgAnalyze(a, c, m, seed);
        const [c1, c2, c3] = res.conditions;
        return {
          metrics: [["Полный период", res.fullPeriod ? `Да (λ=${m})` : "Нет"], ["Период λ", res.period], ["Предпериод", res.preperiod]],
          blocks: [
            { title: "Теорема Халла–Добелла", text: `1. (c, m) = 1: ${c1 ? "да" : "нет"}\n2. Все простые q|m делят (a−1): ${c2 ? "да" : "нет"}\n3. 4|m ⇒ 4|(a−1): ${c3 ? "да" : "нет"}` },
            { title: "Последовательность до повтора", text: `${res.sequence.join(" → ")} → [${res.repeatValue}]` },
          ],
        };
      },
    },
  };

  let activeId = 1;
  let activeTab = "calc";
  let reportPageIdx = 0;
  let reportZoom = 100;

  const taskPillsEl = document.getElementById("taskPills");
  const prevTaskBtn = document.getElementById("prevTaskBtn");
  const nextTaskBtn = document.getElementById("nextTaskBtn");
  const workspaceEl = document.getElementById("workspace");
  const reportViewportEl = document.getElementById("reportViewport");
  const reportTagEl = document.getElementById("reportTag");
  const reportPageInfoEl = document.getElementById("reportPageInfo");
  const repZoomLbl = document.getElementById("repZoomLbl");
  const splitGrid = document.getElementById("splitGrid");

  function countReviewStats() {
    let ok = 0, fail = 0, noted = 0;
    for (let i = 1; i <= 17; i++) {
      const r = reviewState.tasks[i];
      if (!r) continue;
      if (r.status === "ok") ok++;
      if (r.status === "fail") fail++;
      if (r.comment && r.comment.trim()) noted++;
    }
    return { ok, fail, total: ok + fail, noted };
  }

  function updateGlobalReviewUI() {
    const { ok, fail, total } = countReviewStats();
    const pill = document.getElementById("globalStatusPill");
    const pillTxt = document.getElementById("globalStatusText");
    const banner = document.getElementById("submitBanner");
    const bBadge = document.getElementById("bannerBadge");
    const bTitle = document.getElementById("bannerTitle");
    const bSub = document.getElementById("bannerSub");
    const bBtn = document.getElementById("bannerSubmitBtn");

    if (reviewState.sent && !reviewState.dirty) {
      pill.dataset.state = "sent";
      pillTxt.textContent = `Отправлено · ${total}/17`;
      banner.dataset.state = "sent";
      bBadge.textContent = "ОТВЕТ УСПЕШНО ОТПРАВЛЕН";
      bTitle.textContent = `Проверка отправлена (принято: ${ok}, с замечаниями: ${fail})`;
      bSub.textContent = reviewState.sentAt
        ? `Последняя отправка: ${new Date(reviewState.sentAt).toLocaleString("ru-RU")}. Вы можете изменить отметки и отправить повторно.`
        : "Результаты проверки сохранены.";
      bBtn.textContent = "Отправить повторно";
    } else {
      pill.dataset.state = "unsent";
      pillTxt.textContent = `Не отправлено · ${total}/17`;
      banner.dataset.state = "unsent";
      bBadge.textContent = "ОТВЕТ ЕЩЁ НЕ ОТПРАВЛЕН";
      bTitle.textContent = total === 17
        ? `Все 17 заданий проверены (✓ ${ok}, ✕ ${fail}) – нажмите кнопку отправки`
        : `Проверено ${total} из 17 заданий (✓ ${ok}, ✕ ${fail})`;
      bSub.textContent = "Отметки сохраняются локально в браузере. Чтобы студент увидел результаты и замечания, нажмите кнопку отправки.";
      bBtn.textContent = "Отправить результаты проверки";
    }
    renderTaskPills();
  }

  function renderTaskPills() {
    let html = "";
    for (let i = 1; i <= 17; i++) {
      const r = reviewState.tasks[i];
      const cls = [
        "task-pill",
        i === activeId ? "active" : "",
        r?.status === "ok" ? "status-ok" : "",
        r?.status === "fail" ? "status-fail" : "",
      ].filter(Boolean).join(" ");
      const mark = r?.status === "ok" ? "✓" : r?.status === "fail" ? "✕" : "";
      const num = String(i).padStart(2, "0");
      html += `<button type="button" class="${cls}" data-id="${i}" title="${esc(taskById.get(i).title)}">${num}${mark ? `<span>${mark}</span>` : ""}</button>`;
    }
    taskPillsEl.innerHTML = html;
    taskPillsEl.querySelectorAll(".task-pill").forEach(btn => {
      btn.addEventListener("click", () => selectTask(Number(btn.dataset.id)));
    });
    prevTaskBtn.disabled = activeId <= 1;
    nextTaskBtn.disabled = activeId >= 17;
    const activeBtn = taskPillsEl.querySelector(".task-pill.active");
    activeBtn?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }

  // Загрузка изображения страницы отчёта с реальным прогресс-баром и кэшем в памяти
  const pageBlobCache = new Map();
  let currentReportLoadToken = 0;

  async function loadPageWithProgress(src, onProgress) {
    if (pageBlobCache.has(src)) {
      onProgress(100, true);
      return pageBlobCache.get(src);
    }
    onProgress(8, false);
    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const total = Number(res.headers.get("content-length") || 0);
      if (res.body && total > 0) {
        const reader = res.body.getReader();
        const chunks = [];
        let received = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          received += value.length;
          onProgress(Math.min(98, Math.max(10, Math.round((received / total) * 100))), false);
        }
        const blobUrl = URL.createObjectURL(new Blob(chunks, { type: "image/webp" }));
        pageBlobCache.set(src, blobUrl);
        onProgress(100, false);
        return blobUrl;
      }
      onProgress(60, false);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      pageBlobCache.set(src, blobUrl);
      onProgress(100, false);
      return blobUrl;
    } catch {
      onProgress(100, false);
      return src;
    }
  }

  function renderReportPane() {
    const pages = REPORT_PAGES[activeId] || [];
    if (reportPageIdx >= pages.length) reportPageIdx = 0;
    const num = String(activeId).padStart(2, "0");
    reportTagEl.textContent = `ОТЧЁТ · ЗАДАНИЕ ${num}`;
    reportPageInfoEl.textContent = pages.length
      ? `Страница ${reportPageIdx + 1} из ${pages.length} · нажмите на лист для лупы`
      : "Страницы не найдены";
    repZoomLbl.textContent = `${reportZoom}%`;
    document.getElementById("repPrevPage").disabled = reportPageIdx <= 0;
    document.getElementById("repNextPage").disabled = reportPageIdx >= pages.length - 1;

    const progWrap = document.getElementById("reportProgress");
    const progFill = document.getElementById("reportProgressFill");
    const progPct = document.getElementById("reportProgressPct");
    const progLbl = document.getElementById("reportProgressLabel");

    if (!pages.length) {
      progWrap.hidden = true;
      reportViewportEl.innerHTML = `<div class="theory-p">Отчёт по этому заданию не найден.</div>`;
      return;
    }
    const src = pages[reportPageIdx];
    const token = ++currentReportLoadToken;

    if (!pageBlobCache.has(src)) {
      progLbl.textContent = `Загрузка страницы ${reportPageIdx + 1} из ${pages.length}...`;
      progPct.textContent = "5%";
      progFill.style.width = "5%";
      progWrap.hidden = false;
      reportViewportEl.innerHTML = `<div class="theory-p" style="padding:32px 0;font-weight:500;">Загружается страница отчёта...</div>`;
    } else {
      progWrap.hidden = true;
    }

    loadPageWithProgress(src, (pct, fromCache) => {
      if (token !== currentReportLoadToken) return;
      progPct.textContent = `${pct}%`;
      progFill.style.width = `${pct}%`;
      if (fromCache) progWrap.hidden = true;
    }).then(resolvedUrl => {
      if (token !== currentReportLoadToken) return;
      reportViewportEl.innerHTML = `<img class="report-page-img" id="activeReportImg" src="${resolvedUrl}" alt="Отчёт по заданию ${activeId}, страница ${reportPageIdx + 1}" style="width:${reportZoom}%">`;
      const imgEl = document.getElementById("activeReportImg");
      const finish = () => {
        if (token !== currentReportLoadToken) return;
        progPct.textContent = "100%";
        progFill.style.width = "100%";
        setTimeout(() => { if (token === currentReportLoadToken) progWrap.hidden = true; }, 180);
      };
      if (imgEl.complete) finish();
      else { imgEl.addEventListener("load", finish, { once: true }); imgEl.addEventListener("error", finish, { once: true }); }
      imgEl.addEventListener("click", () => openLightbox());
    });
  }

  function renderWorkspace() {
    const t = taskById.get(activeId);
    const spec = SPECS[activeId];
    const tr = getTaskReview(activeId);
    const num = String(t.id).padStart(2, "0");

    let bodyHtml = "";
    if (activeTab === "calc") {
      const presetsHtml = spec.presets.map((p, idx) =>
        `<button type="button" class="preset-chip" data-preset="${idx}">${esc(p.label)}</button>`
      ).join("");
      const fieldsHtml = spec.fields.map(f => {
        if (f.type === "select") {
          const opts = f.options.map(([val, lbl]) =>
            `<option value="${esc(val)}" ${val === f.value ? "selected" : ""}>${esc(lbl)}</option>`
          ).join("");
          return `<div class="field"><label for="f_${f.name}">${esc(f.label)}</label><select id="f_${f.name}" name="${f.name}">${opts}</select></div>`;
        }
        return `<div class="field"><label for="f_${f.name}">${esc(f.label)}</label><input id="f_${f.name}" name="${f.name}" type="text" value="${esc(f.value)}"></div>`;
      }).join("");

      bodyHtml = `
        <div class="presets-row">${presetsHtml}</div>
        <form id="calcForm" novalidate>
          <div class="form-grid">${fieldsHtml}</div>
          <div class="run-row">
            <button type="submit" class="btn-run">Вычислить</button>
            <button type="button" class="btn-ghost" id="copyBtn">Копировать результат</button>
          </div>
        </form>
        <div id="calcOutput"></div>
      `;
    } else if (activeTab === "theory") {
      bodyHtml = `
        <div class="theory-box">
          ${t.theory.map(p => `<p class="theory-p">${esc(p)}</p>`).join("")}
          ${t.formulas.map(f => `<div class="formula-pill mono">${esc(f)}</div>`).join("")}
          <p class="theory-p"><strong>Вывод.</strong> ${esc(t.conclusion)}</p>
        </div>
      `;
    } else {
      bodyHtml = t.codeBlocks.map(cb => `
        <div class="code-panel">
          <div class="code-head mono"><span>${esc(cb.name)}</span><span>Python 3</span></div>
          <pre class="code-pre mono"><code>${esc(cb.code)}</code></pre>
        </div>
      `).join("");
    }

    const showCommentBox = tr.status === "fail" || tr.showNote || (tr.comment && tr.comment.trim().length > 0);
    const reviewHtml = `
      <div class="review-box">
        <div class="review-label mono">Оценка задания ${num}</div>
        <div class="review-bar">
          <div class="review-actions">
            <button type="button" class="grade-btn ok ${tr.status === "ok" ? "selected" : ""}" id="gradeOkBtn">✓ Зачтено</button>
            <button type="button" class="grade-btn fail ${tr.status === "fail" ? "selected" : ""}" id="gradeFailBtn">✕ Замечание</button>
            <button type="button" class="note-toggle-btn ${showCommentBox ? "active" : ""}" id="toggleNoteBtn">${showCommentBox ? "Скрыть комментарий" : "+ Комментарий"}</button>
          </div>
          ${activeId < 17
            ? `<button type="button" class="next-inline-btn" id="inlineNextBtn">Следующее →</button>`
            : `<button type="button" class="next-inline-btn" id="inlineFinishBtn">Завершить и отправить →</button>`}
        </div>
        ${showCommentBox ? `
          <div class="comment-wrap">
            <label for="taskCommentInput">Замечание / комментарий к заданию ${num}</label>
            <textarea id="taskCommentInput" rows="2" placeholder="Укажите замечание или комментарий по заданию...">${esc(tr.comment || "")}</textarea>
          </div>
        ` : ""}
      </div>
    `;

    workspaceEl.innerHTML = `
      <div class="ws-head">
        <div class="ws-top-row">
          <div class="ws-tag mono">ЗАДАНИЕ ${num} ИЗ 17</div>
          <div class="tabs" role="tablist">
            <button type="button" class="tab-btn ${activeTab === "calc" ? "active" : ""}" data-tab="calc">Калькулятор</button>
            <button type="button" class="tab-btn ${activeTab === "theory" ? "active" : ""}" data-tab="theory">Теория</button>
            <button type="button" class="tab-btn ${activeTab === "code" ? "active" : ""}" data-tab="code">Python</button>
          </div>
        </div>
        <h2 class="ws-title">${esc(t.title)}</h2>
      </div>
      ${bodyHtml}
      ${reviewHtml}
    `;

    workspaceEl.querySelectorAll(".tab-btn").forEach(btn => {
      btn.addEventListener("click", () => { activeTab = btn.dataset.tab; renderWorkspace(); });
    });

    // Кнопки оценки и замечаний
    document.getElementById("gradeOkBtn").addEventListener("click", () => {
      tr.status = tr.status === "ok" ? null : "ok";
      markDirty();
      renderWorkspace();
    });
    document.getElementById("gradeFailBtn").addEventListener("click", () => {
      tr.status = tr.status === "fail" ? null : "fail";
      if (tr.status === "fail") tr.showNote = true;
      markDirty();
      renderWorkspace();
      document.getElementById("taskCommentInput")?.focus();
    });
    document.getElementById("toggleNoteBtn").addEventListener("click", () => {
      tr.showNote = !showCommentBox;
      saveReviewLocal();
      renderWorkspace();
      if (tr.showNote) document.getElementById("taskCommentInput")?.focus();
    });
    const commentEl = document.getElementById("taskCommentInput");
    if (commentEl) {
      commentEl.addEventListener("input", () => {
        tr.comment = commentEl.value;
        markDirty();
      });
    }
    document.getElementById("inlineNextBtn")?.addEventListener("click", () => selectTask(activeId + 1));
    document.getElementById("inlineFinishBtn")?.addEventListener("click", openSubmitModal);

    if (activeTab === "calc") {
      const form = document.getElementById("calcForm");
      const execute = () => {
        const values = {};
        spec.fields.forEach(f => { values[f.name] = form.elements[f.name].value; });
        const outEl = document.getElementById("calcOutput");
        try {
          const res = spec.run(values);
          const metricsHtml = res.metrics.map(([l, val]) => `
            <div class="metric"><div class="metric-lbl">${esc(l)}</div><div class="metric-val mono">${esc(val)}</div></div>
          `).join("");
          const blocksHtml = res.blocks.map(b => `
            <div><div class="result-block-title mono">${esc(b.title)}</div>${b.html ? b.html : `<pre class="result-pre mono">${esc(b.text)}</pre>`}</div>
          `).join("");
          outEl.innerHTML = `<div class="result-card"><div class="metric-grid">${metricsHtml}</div>${blocksHtml}</div>`;
        } catch (err) {
          outEl.innerHTML = `<div class="error-box" role="alert">${esc(err.message)}</div>`;
        }
      };
      form.addEventListener("submit", e => { e.preventDefault(); execute(); });
      workspaceEl.querySelectorAll(".preset-chip").forEach(chip => {
        chip.addEventListener("click", () => {
          const preset = spec.presets[Number(chip.dataset.preset)];
          Object.entries(preset.values).forEach(([k, val]) => { if (form.elements[k]) form.elements[k].value = val; });
          execute();
        });
      });
      document.getElementById("copyBtn").addEventListener("click", () => {
        navigator.clipboard?.writeText(document.getElementById("calcOutput").innerText).then(() => {
          const btn = document.getElementById("copyBtn");
          btn.textContent = "Скопировано";
          setTimeout(() => { btn.textContent = "Копировать результат"; }, 1600);
        });
      });
      execute();
    }
  }

  function selectTask(id) {
    activeId = Math.max(1, Math.min(17, id));
    reportPageIdx = 0;
    renderTaskPills();
    renderWorkspace();
    renderReportPane();
  }

  // Навигация стрелками
  prevTaskBtn.addEventListener("click", () => selectTask(activeId - 1));
  nextTaskBtn.addEventListener("click", () => selectTask(activeId + 1));

  // Управление страницами отчёта и масштабом
  document.getElementById("repPrevPage").addEventListener("click", () => {
    if (reportPageIdx > 0) { reportPageIdx--; renderReportPane(); }
  });
  document.getElementById("repNextPage").addEventListener("click", () => {
    const pages = REPORT_PAGES[activeId] || [];
    if (reportPageIdx < pages.length - 1) { reportPageIdx++; renderReportPane(); }
  });
  document.getElementById("repZoomIn").addEventListener("click", () => {
    reportZoom = Math.min(180, reportZoom + 20);
    renderReportPane();
  });
  document.getElementById("repZoomOut").addEventListener("click", () => {
    reportZoom = Math.max(60, reportZoom - 20);
    renderReportPane();
  });

  // Переключатель панелей для узких/квадратных мониторов
  document.querySelectorAll(".pane-switch-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pane-switch-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      splitGrid.dataset.mobilePane = btn.dataset.pane;
    });
  });

  // Полноэкранный просмотр страницы отчёта с масштабированием (лупой) и перелистыванием
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxStage = document.getElementById("lightboxStage");
  const lightboxImg = document.getElementById("lightboxImg");
  const lbTitleEl = document.getElementById("lbTitle");
  const lbZoomLbl = document.getElementById("lbZoomLbl");
  const lbPrevBtn = document.getElementById("lbPrevPage");
  const lbNextBtn = document.getElementById("lbNextPage");
  const lbProgress = document.getElementById("lbProgress");
  const lbProgressFill = document.getElementById("lbProgressFill");
  let lbZoom = 100;
  let lbLoadToken = 0;

  function applyLightboxZoom() {
    lbZoomLbl.textContent = `${lbZoom}%`;
    const baseWidth = Math.min(920, Math.max(520, lightboxStage.clientWidth - 40));
    if (lbZoom <= 100) {
      lightboxImg.style.maxWidth = `${Math.round((baseWidth * lbZoom) / 100)}px`;
      lightboxImg.style.width = `${Math.round((baseWidth * lbZoom) / 100)}px`;
      lightboxStage.classList.remove("zoomed");
    } else {
      lightboxImg.style.maxWidth = "none";
      lightboxImg.style.width = `${Math.round((baseWidth * lbZoom) / 100)}px`;
      lightboxStage.classList.add("zoomed");
    }
  }

  function renderLightboxPage() {
    const pages = REPORT_PAGES[activeId] || [];
    if (!pages.length) return;
    if (reportPageIdx >= pages.length) reportPageIdx = 0;
    const num = String(activeId).padStart(2, "0");
    lbTitleEl.textContent = `ЗАДАНИЕ ${num} · СТРАНИЦА ${reportPageIdx + 1} ИЗ ${pages.length} · КОЛЁСИКО / + − ДЛЯ МАСШТАБА`;
    lbPrevBtn.disabled = reportPageIdx <= 0;
    lbNextBtn.disabled = reportPageIdx >= pages.length - 1;
    applyLightboxZoom();

    const src = pages[reportPageIdx];
    const token = ++lbLoadToken;
    if (!pageBlobCache.has(src)) {
      lbProgress.hidden = false;
      lbProgressFill.style.width = "10%";
    }
    loadPageWithProgress(src, pct => {
      if (token !== lbLoadToken) return;
      lbProgressFill.style.width = `${pct}%`;
    }).then(resolvedUrl => {
      if (token !== lbLoadToken) return;
      lightboxImg.src = resolvedUrl;
      lightboxStage.scrollTop = 0;
      lightboxStage.scrollLeft = 0;
      setTimeout(() => { if (token === lbLoadToken) lbProgress.hidden = true; }, 160);
    });
  }

  function openLightbox() {
    lbZoom = 120;
    renderLightboxPage();
    lightboxModal.classList.add("open");
    lightboxModal.setAttribute("aria-hidden", "false");
  }
  function closeLightbox() {
    lightboxModal.classList.remove("open");
    lightboxModal.setAttribute("aria-hidden", "true");
  }
  function setLightboxZoom(next) {
    lbZoom = Math.max(50, Math.min(350, next));
    applyLightboxZoom();
  }

  document.getElementById("closeLightboxBtn").addEventListener("click", closeLightbox);
  document.getElementById("lbZoomIn").addEventListener("click", () => setLightboxZoom(lbZoom + 25));
  document.getElementById("lbZoomOut").addEventListener("click", () => setLightboxZoom(lbZoom - 25));
  document.getElementById("lbZoomReset").addEventListener("click", () => setLightboxZoom(100));
  lbPrevBtn.addEventListener("click", () => {
    if (reportPageIdx > 0) { reportPageIdx--; renderReportPane(); renderLightboxPage(); }
  });
  lbNextBtn.addEventListener("click", () => {
    const pages = REPORT_PAGES[activeId] || [];
    if (reportPageIdx < pages.length - 1) { reportPageIdx++; renderReportPane(); renderLightboxPage(); }
  });
  lightboxImg.addEventListener("click", () => setLightboxZoom(lbZoom >= 200 ? 100 : lbZoom + 50));
  lightboxStage.addEventListener("wheel", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      e.preventDefault();
      setLightboxZoom(lbZoom + (e.deltaY < 0 ? 20 : -20));
    }
  }, { passive: false });
  document.addEventListener("keydown", e => {
    if (!lightboxModal.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "+" || e.key === "=") setLightboxZoom(lbZoom + 25);
    else if (e.key === "-") setLightboxZoom(lbZoom - 25);
    else if (e.key === "0") setLightboxZoom(100);
    else if (e.key === "ArrowLeft") lbPrevBtn.click();
    else if (e.key === "ArrowRight") lbNextBtn.click();
  });
  lightboxModal.addEventListener("click", e => { if (e.target === lightboxModal) closeLightbox(); });

  // Сводка проверки и явная отправка в Firebase Realtime Database
  const submitModal = document.getElementById("submitModal");
  const reviewerNameEl = document.getElementById("reviewerName");
  const generalNoteEl = document.getElementById("generalNote");
  const submitFeedbackEl = document.getElementById("submitFeedback");

  function buildPlainSummary() {
    const stats = countReviewStats();
    const reviewer = (reviewerNameEl.value || reviewState.reviewerName || "").trim();
    const general = (generalNoteEl.value || reviewState.generalNote || "").trim();
    const lines = [
      `Проверка портфолио МОК (Вариант 1)`,
      `Зачтено: ${stats.ok} | С замечаниями: ${stats.fail} | Без отметки: ${17 - stats.total}`,
    ];
    if (reviewer) lines.push(`Преподаватель: ${reviewer}`);
    if (general) lines.push(`Общий комментарий: ${general}`);
    lines.push("");
    for (let i = 1; i <= 17; i++) {
      const r = reviewState.tasks[i];
      const st = r?.status === "ok" ? "[✓]" : r?.status === "fail" ? "[✕]" : "[ ]";
      const note = r?.comment?.trim() ? ` — ${r.comment.trim()}` : "";
      lines.push(`${st} ${String(i).padStart(2, "0")}. ${taskById.get(i).title}${note}`);
    }
    return lines.join("\n");
  }

  async function copyTextReliable(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {}
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    document.body.removeChild(ta);
    return ok;
  }

  function openSubmitModal() {
    const stats = countReviewStats();
    reviewerNameEl.value = reviewState.reviewerName || "";
    generalNoteEl.value = reviewState.generalNote || "";
    document.getElementById("modalCounters").innerHTML = `
      <span class="summary-badge">✓ Зачтено: ${stats.ok}</span>
      <span class="summary-badge">✕ Замечаний: ${stats.fail}</span>
      <span class="summary-badge">Без отметки: ${17 - stats.total}</span>
    `;
    document.getElementById("modalSummaryList").textContent = buildPlainSummary();
    submitFeedbackEl.innerHTML = "";
    submitModal.classList.add("open");
    submitModal.setAttribute("aria-hidden", "false");
  }
  function closeSubmitModal() {
    submitModal.classList.remove("open");
    submitModal.setAttribute("aria-hidden", "true");
  }

  document.getElementById("openSubmitBtn").addEventListener("click", openSubmitModal);
  document.getElementById("bannerSubmitBtn").addEventListener("click", openSubmitModal);
  document.getElementById("closeModalBtn").addEventListener("click", closeSubmitModal);
  submitModal.addEventListener("click", e => { if (e.target === submitModal) closeSubmitModal(); });

  reviewerNameEl.addEventListener("input", () => {
    reviewState.reviewerName = reviewerNameEl.value;
    saveReviewLocal();
    document.getElementById("modalSummaryList").textContent = buildPlainSummary();
  });
  generalNoteEl.addEventListener("input", () => {
    reviewState.generalNote = generalNoteEl.value;
    saveReviewLocal();
    document.getElementById("modalSummaryList").textContent = buildPlainSummary();
  });

  const bannerCopyBtn = document.getElementById("bannerCopyBtn");
  bannerCopyBtn.addEventListener("click", async () => {
    const ok = await copyTextReliable(buildPlainSummary());
    bannerCopyBtn.classList.add("copied");
    bannerCopyBtn.textContent = ok ? "✓ Ответ скопирован" : "Не удалось скопировать";
    setTimeout(() => {
      bannerCopyBtn.classList.remove("copied");
      bannerCopyBtn.textContent = "Скопировать ответ";
    }, 2200);
  });

  document.getElementById("copySummaryBtn").addEventListener("click", async () => {
    const ok = await copyTextReliable(buildPlainSummary());
    submitFeedbackEl.innerHTML = ok
      ? `<div class="ok-box">Ответ скопирован в буфер обмена.</div>`
      : `<div class="error-box">Не удалось скопировать автоматически. Выделите текст сводки выше вручную.</div>`;
  });

  document.getElementById("confirmSendBtn").addEventListener("click", async () => {
    const btn = document.getElementById("confirmSendBtn");
    const dbUrl = (BACKEND.firebaseDatabaseUrl || "").replace(/\/+$/, "");
    const col = BACKEND.collectionPath || "mok_reviews_v1";
    const payload = {
      submittedAt: new Date().toISOString(),
      reviewerName: reviewerNameEl.value.trim(),
      generalNote: generalNoteEl.value.trim(),
      stats: countReviewStats(),
      tasks: {},
    };
    for (let i = 1; i <= 17; i++) {
      const r = reviewState.tasks[i];
      if (r && (r.status || (r.comment && r.comment.trim()))) {
        payload.tasks[`t${String(i).padStart(2, "0")}`] = {
          id: i,
          status: r.status || "note",
          comment: (r.comment || "").trim(),
        };
      }
    }

    if (!dbUrl) {
      submitFeedbackEl.innerHTML = `<div class="error-box">База Firebase ещё не привязана (укажите firebaseDatabaseUrl в firebase-config.js). Пока вы можете скопировать сводку кнопкой «Скопировать текстом».</div>`;
      return;
    }

    btn.disabled = true;
    btn.textContent = "Отправка...";
    try {
      const res = await fetch(`${dbUrl}/${col}.json`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Ошибка сервера (${res.status}). Проверьте правила записи Firebase.`);
      reviewState.sent = true;
      reviewState.dirty = false;
      reviewState.sentAt = payload.submittedAt;
      saveReviewLocal();
      updateGlobalReviewUI();
      submitFeedbackEl.innerHTML = `<div class="ok-box">Результаты проверки успешно отправлены.</div>`;
    } catch (err) {
      submitFeedbackEl.innerHTML = `<div class="error-box">Не удалось отправить: ${esc(err.message)}</div>`;
    } finally {
      btn.disabled = false;
      btn.textContent = "Подтвердить и отправить";
    }
  });

  // Переключение светлой и тёмной темы
  const root = document.documentElement;
  if (localStorage.getItem("mok-theme") === "dark") root.setAttribute("data-theme", "dark");
  document.getElementById("themeToggle").addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    if (next === "dark") root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
    localStorage.setItem("mok-theme", next);
  });

  // Начальная отрисовка
  updateGlobalReviewUI();
  selectTask(1);
})();
