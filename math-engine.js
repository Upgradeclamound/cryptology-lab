// Математическое ядро калькулятора (теория чисел, конечные группы и поля, эллиптические кривые, ЛКГ)

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.CryptoMath = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Неотрицательный остаток от деления a на m
  const mod = (a, m) => ((a % m) + m) % m;

  // Целочисленный квадратный корень
  function isqrt(n) {
    if (n < 0) throw new Error("Корень из отрицательного числа не определён.");
    if (n < 2) return n;
    let x = Math.floor(Math.sqrt(n));
    while ((x + 1) * (x + 1) <= n) x++;
    while (x * x > n) x--;
    return x;
  }

  // Расширенный алгоритм Евклида (НОД и коэффициенты Безу)
  function extendedGcd(a, b) {
    let prev = Math.abs(a), curr = Math.abs(b);
    let x = 1, nx = 0, y = 0, ny = 1;
    const steps = [];
    while (curr !== 0) {
      const q = Math.floor(prev / curr);
      const r = prev - q * curr;
      steps.push({ prev, curr, q, r });
      prev = curr; curr = r;
      const tx = x - q * nx; x = nx; nx = tx;
      const ty = y - q * ny; y = ny; ny = ty;
    }
    const fx = a < 0 ? -x : x;
    const fy = b < 0 ? -y : y;
    return { d: prev, x: fx, y: fy, steps };
  }

  // Решето Эратосфена до заданной границы
  function eratosthenes(limit) {
    if (limit < 2) return [];
    const marked = new Uint8Array(limit + 1).fill(1);
    const root = isqrt(limit);
    for (let p = 2; p <= root; p++) {
      if (marked[p]) {
        for (let m = p * p; m <= limit; m += p) marked[m] = 0;
      }
    }
    const primes = [];
    for (let n = 2; n <= limit; n++) if (marked[n]) primes.push(n);
    return primes;
  }

  // Решето Аткина до заданной границы
  function atkin(limit) {
    if (limit < 2) return [];
    const marked = new Uint8Array(limit + 1);
    const root = isqrt(limit);
    for (let x = 1; x <= root; x++) {
      for (let y = 1; y <= root; y++) {
        const n1 = 4 * x * x + y * y;
        if (n1 <= limit && (n1 % 12 === 1 || n1 % 12 === 5)) marked[n1] ^= 1;
        const n2 = 3 * x * x + y * y;
        if (n2 <= limit && n2 % 12 === 7) marked[n2] ^= 1;
        if (x > y) {
          const n3 = 3 * x * x - y * y;
          if (n3 <= limit && n3 % 12 === 11) marked[n3] ^= 1;
        }
      }
    }
    for (let n = 5; n <= root; n++) {
      if (marked[n]) {
        const sq = n * n;
        for (let m = sq; m <= limit; m += sq) marked[m] = 0;
      }
    }
    const res = [];
    if (limit >= 2) res.push(2);
    if (limit >= 3) res.push(3);
    for (let n = 5; n <= limit; n++) if (marked[n]) res.push(n);
    return res;
  }

  // Проверка простоты числа перебором нечётных делителей
  function isPrime(n) {
    if (n < 2 || n % 2 === 0) return n === 2;
    const r = isqrt(n);
    for (let d = 3; d <= r; d += 2) if (n % d === 0) return false;
    return true;
  }

  // Разложение на простые множители пробными делениями
  function trialFactors(n) {
    if (n < 1) throw new Error("Для факторизации требуется n ≥ 1.");
    const factors = [];
    let d = 2, val = n;
    while (d * d <= val) {
      while (val % d === 0) {
        factors.push(d);
        val = Math.floor(val / d);
      }
      d += d === 2 ? 1 : 2;
    }
    if (val > 1) factors.push(val);
    return factors;
  }

  // Поиск нетривиального делителя методом Ферма
  function fermatDivisor(n, steps = 2048) {
    if (n < 2) return null;
    if (n % 2 === 0) return 2;
    const start = isqrt(n - 1) + 1;
    for (let u = start; u < start + steps; u++) {
      const diff = u * u - n;
      const v = isqrt(diff);
      if (v * v === diff && u - v > 1) return u - v;
    }
    return null;
  }

  // Поиск делителя ро-методом Полларда
  function pollardDivisor(n, steps = 2048) {
    if (n < 2) return null;
    if (n % 2 === 0) return 2;
    for (let c = 1; c <= 12; c++) {
      let slow = 2, fast = 2;
      for (let i = 0; i < steps; i++) {
        slow = (slow * slow + c) % n;
        fast = (fast * fast + c) % n;
        fast = (fast * fast + c) % n;
        const d = extendedGcd(slow - fast, n).d;
        if (d > 1 && d < n) return d;
        if (d === n) break;
      }
    }
    return null;
  }

  // Каноническое разложение числа выбранным методом
  function factorize(n, method = "trial") {
    if (n < 1) throw new Error("Для факторизации требуется n ≥ 1.");
    if (method === "trial") return trialFactors(n);
    const splitter = method === "fermat" ? fermatDivisor : method === "pollard" ? pollardDivisor : null;
    if (!splitter) throw new Error("Методы: trial, fermat, pollard.");
    const factors = [];
    const remaining = n > 1 ? [n] : [];
    while (remaining.length) {
      const val = remaining.pop();
      if (isPrime(val)) { factors.push(val); continue; }
      const div = splitter(val);
      if (div === null) factors.push(...trialFactors(val));
      else remaining.push(div, Math.floor(val / div));
    }
    return factors.sort((a, b) => a - b);
  }

  // Форматирование списка простых множителей в канонический вид
  function canonicalText(factors) {
    if (!factors.length) return "1";
    const counts = new Map();
    for (const p of factors) counts.set(p, (counts.get(p) || 0) + 1);
    return [...counts.entries()].map(([p, e]) => (e === 1 ? `${p}` : `${p}^${e}`)).join(" · ");
  }

  // Расчёт функции Эйлера по различным простым делителям
  function totient(m) {
    if (m < 1) throw new Error("Для функции Эйлера требуется m ≥ 1.");
    const primes = [...new Set(trialFactors(m))];
    let res = m;
    for (const p of primes) res -= Math.floor(res / p);
    return { value: res, primes };
  }

  // Нахождение обратного элемента в кольце вычетов Zm
  function inverseMod(a, m) {
    if (m < 2) throw new Error("Модуль должен быть не меньше 2.");
    const { d, x } = extendedGcd(a, m);
    return d === 1 ? mod(x, m) : null;
  }

  // Решение линейного сравнения ax ≡ b (mod m)
  function linearCongruence(a, b, m) {
    if (m < 2) throw new Error("Модуль должен быть не меньше 2.");
    const { d, x } = extendedGcd(a, m);
    if (mod(b, d) !== 0) return { d, roots: [] };
    const step = Math.floor(m / d);
    const first = mod(Math.floor(b / d) * x, step);
    const roots = [];
    for (let i = 0; i < d; i++) roots.push(first + i * step);
    return { d, step, roots };
  }

  // Решение системы сравнений китайским алгоритмом
  function chineseRemainders(pairs) {
    if (!pairs.length) throw new Error("Укажите хотя бы одно сравнение.");
    let residue = 0, modulus = 1;
    const steps = [];
    for (const [target, nextMod] of pairs) {
      if (nextMod < 2) throw new Error("Модули должны быть не меньше 2.");
      const { d: common, x: coeff } = extendedGcd(modulus, nextMod);
      const diff = target - residue;
      if (mod(diff, common) !== 0) return null;
      const step = Math.floor(nextMod / common);
      const offset = mod(Math.floor(diff / common) * coeff, step);
      residue += modulus * offset;
      modulus *= step;
      steps.push({ target, nextMod, residue, modulus });
    }
    return { residue, modulus, steps };
  }

  // Быстрое двоичное возведение в степень по модулю
  function powerMod(base, exp, modulus) {
    if (modulus < 2 || exp < 0) throw new Error("Требуются m ≥ 2 и k ≥ 0.");
    let result = 1n;
    let b = BigInt(mod(base, modulus));
    let e = BigInt(exp);
    const m = BigInt(modulus);
    while (e > 0n) {
      if (e & 1n) result = (result * b) % m;
      b = (b * b) % m;
      e >>= 1n;
    }
    return Number(result);
  }

  // Поиск наименьшего первообразного корня по модулю m
  function primitiveRoot(m) {
    if (m < 2) throw new Error("Модуль должен быть не меньше 2.");
    if (m !== 2 && m !== 4) {
      const odd = m % 2 === 0 ? Math.floor(m / 2) : m;
      if (odd % 2 === 0 || new Set(trialFactors(odd)).size !== 1) return null;
    }
    const order = totient(m).value;
    const divisors = [...new Set(trialFactors(order))];
    for (let cand = 1; cand < m; cand++) {
      if (extendedGcd(cand, m).d !== 1) continue;
      if (divisors.every(q => powerMod(cand, Math.floor(order / q), m) !== 1)) return cand;
    }
    return null;
  }

  // Построение приведённой системы вычетов по модулю m
  function reducedResidues(m) {
    const root = primitiveRoot(m);
    const phi = totient(m).value;
    if (root === null) {
      const list = [];
      for (let a = 1; a < m; a++) if (extendedGcd(a, m).d === 1) list.push(a);
      return { root: null, residues: list, phi };
    }
    const list = [];
    for (let k = 0; k < phi; k++) list.push(powerMod(root, k, m));
    return { root, residues: list, phi };
  }

  // Решение степенного сравнения x^k ≡ b (mod m)
  function powerCongruence(k, b, m) {
    if (m < 2 || k < 1) throw new Error("Требуются m ≥ 2 и k ≥ 1.");
    const target = mod(b, m);
    const roots = [];
    for (let x = 0; x < m; x++) if (powerMod(x, k, m) === target) roots.push(x);
    return roots;
  }

  // Решение показательного сравнения a^k ≡ b (mod m) с поиском цикла
  function exponentialCongruence(a, b, m) {
    if (m < 2) throw new Error("Модуль должен быть не меньше 2.");
    const indices = new Map();
    const orbit = [];
    let val = 1;
    while (!indices.has(val)) {
      indices.set(val, orbit.length);
      orbit.push(val);
      val = mod(val * a, m);
    }
    const target = mod(b, m);
    const cycleStart = indices.get(val);
    const cycleLen = orbit.length - cycleStart;
    if (!indices.has(target)) return { found: false, orbit, cycleStart, cycleLen };
    const first = indices.get(target);
    return {
      found: true,
      first,
      period: first >= cycleStart ? cycleLen : null,
      orbit,
      cycleStart,
      cycleLen,
    };
  }

  // Вычисление символа Лежандра по критерию Эйлера
  function legendre(a, p) {
    if (p < 3 || !isPrime(p)) throw new Error("Знаменатель p должен быть нечётным простым числом.");
    const val = powerMod(a, Math.floor((p - 1) / 2), p);
    return val === p - 1 ? -1 : val;
  }

  // Вычисление символа Якоби по закону квадратичной взаимности
  function jacobi(a, n) {
    if (n < 1 || n % 2 === 0) throw new Error("Знаменатель n должен быть положительным нечётным числом.");
    let aa = mod(a, n), nn = n, sign = 1;
    while (aa !== 0) {
      while (aa % 2 === 0) {
        aa = Math.floor(aa / 2);
        if (nn % 8 === 3 || nn % 8 === 5) sign = -sign;
      }
      if (aa % 4 === 3 && nn % 4 === 3) sign = -sign;
      const tmp = nn % aa;
      nn = aa;
      aa = tmp;
    }
    return nn === 1 ? sign : 0;
  }

  // Построение носителя и операции групп вычетов Zm+ и Zm*
  function residueGroup(m, multiplication) {
    if (m < 2) throw new Error("Модуль должен быть не меньше 2.");
    if (multiplication) {
      const members = [];
      for (let a = 1; a < m; a++) if (extendedGcd(a, m).d === 1) members.push(a);
      return { members, identity: 1, combine: (a, b) => (a * b) % m };
    }
    const members = [];
    for (let a = 0; a < m; a++) members.push(a);
    return { members, identity: 0, combine: (a, b) => (a + b) % m };
  }

  // Порядки всех элементов в группе Zm+ или Zm*
  function elementOrders(m, multiplication) {
    const { members } = residueGroup(m, multiplication);
    const out = [];
    if (!multiplication) {
      for (const a of members) out.push([a, Math.floor(m / extendedGcd(a, m).d)]);
      return out;
    }
    const groupOrder = members.length;
    const divisors = [...new Set(trialFactors(groupOrder))];
    for (const a of members) {
      let ord = groupOrder;
      for (const p of divisors) {
        while (ord % p === 0 && powerMod(a, Math.floor(ord / p), m) === 1) ord = Math.floor(ord / p);
      }
      out.push([a, ord]);
    }
    return out;
  }

  // Построение циклической подгруппы по образующему элементу
  function cyclicSubgroup(gen, identity, combine) {
    const set = new Set([identity]);
    let cur = gen;
    while (cur !== identity) {
      set.add(cur);
      cur = combine(cur, gen);
    }
    return [...set].sort((a, b) => a - b);
  }

  // Разложение группы на все подгруппы и смежные классы
  function groupDecomposition(m, multiplication) {
    const { members, identity, combine } = residueGroup(m, multiplication);
    const cycles = new Map(members.map(a => [a, cyclicSubgroup(a, identity, combine)]));
    const keyOf = arr => arr.join(",");
    const trivial = [identity];
    const known = new Map([[keyOf(trivial), trivial]]);
    const pending = [trivial];
    while (pending.length) {
      const sub = pending.pop();
      const subSet = new Set(sub);
      for (const a of members) {
        if (subSet.has(a)) continue;
        const largerSet = new Set();
        for (const h of sub) for (const v of cycles.get(a)) largerSet.add(combine(h, v));
        const larger = [...largerSet].sort((x, y) => x - y);
        const k = keyOf(larger);
        if (!known.has(k)) { known.set(k, larger); pending.push(larger); }
      }
    }
    const subgroups = [...known.values()].sort((a, b) => {
      if (a.length !== b.length) return a.length - b.length;
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
      return 0;
    });
    return subgroups.map(h => {
      const rem = new Set(members);
      const cosets = [];
      while (rem.size) {
        const rep = Math.min(...rem);
        const part = [...new Set(h.map(x => combine(rep, x)))].sort((x, y) => x - y);
        cosets.push(part);
        for (const x of part) rem.delete(x);
      }
      return { subgroup: h, cosets };
    });
  }

  // Нормализация коэффициентов многочлена по модулю p
  function polyNorm(coeffs, p) {
    const res = coeffs.length ? coeffs.map(v => mod(v, p)) : [0];
    while (res.length > 1 && res[res.length - 1] === 0) res.pop();
    return res;
  }

  // Сложение двух многочленов над GF(p)
  function polyAdd(a, b, p) {
    const len = Math.max(a.length, b.length);
    const res = [];
    for (let i = 0; i < len; i++) res.push((a[i] || 0) + (b[i] || 0));
    return polyNorm(res, p);
  }

  // Умножение многочлена на константу в GF(p)
  function polyScale(a, s, p) {
    return polyNorm(a.map(v => v * s), p);
  }

  // Вычитание многочленов над GF(p)
  function polySub(a, b, p) {
    return polyAdd(a, polyScale(b, -1, p), p);
  }

  // Произведение многочленов над GF(p)
  function polyMul(a, b, p) {
    const res = new Array(a.length + b.length - 1).fill(0);
    for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) res[i + j] += a[i] * b[j];
    return polyNorm(res, p);
  }

  // Деление многочленов с остатком над GF(p)
  function polyDivMod(a, b, p) {
    a = polyNorm(a, p); b = polyNorm(b, p);
    if (b.length === 1 && b[0] === 0) throw new Error("Деление на нулевой многочлен.");
    const q = new Array(Math.max(1, a.length - b.length + 1)).fill(0);
    const inv = inverseMod(b[b.length - 1], p);
    while (!(a.length === 1 && a[0] === 0) && a.length >= b.length) {
      const shift = a.length - b.length;
      const coeff = mod(a[a.length - 1] * inv, p);
      q[shift] = coeff;
      const term = new Array(shift).fill(0).concat(polyScale(b, coeff, p));
      a = polySub(a, term, p);
    }
    return { q: polyNorm(q, p), r: a };
  }

  // Расширенный алгоритм Евклида для многочленов с нормировкой НОД
  function polyExtendedGcd(a, b, p) {
    if (![2, 3, 5, 7].includes(p)) throw new Error("Допустимые характеристики: 2, 3, 5, 7.");
    a = polyNorm(a, p); b = polyNorm(b, p);
    let u = [1], nu = [0], v = [0], nv = [1];
    while (!(b.length === 1 && b[0] === 0)) {
      const { q, r } = polyDivMod(a, b, p);
      a = b; b = r;
      const tu = polySub(u, polyMul(q, nu, p), p); u = nu; nu = tu;
      const tv = polySub(v, polyMul(q, nv, p), p); v = nv; nv = tv;
    }
    if (a.length === 1 && a[0] === 0) return { d: [0], u: [0], v: [0] };
    const scale = inverseMod(a[a.length - 1], p);
    return { d: polyScale(a, scale, p), u: polyScale(u, scale, p), v: polyScale(v, scale, p) };
  }

  // Запись многочлена в текстовом виде
  function polyText(coeffs) {
    const terms = [];
    for (let i = coeffs.length - 1; i >= 0; i--) {
      const v = coeffs[i];
      if (!v) continue;
      if (i === 0) terms.push(String(v));
      else {
        const x = i === 1 ? "x" : `x^${i}`;
        terms.push(v === 1 ? x : `${v}${x}`);
      }
    }
    return terms.length ? terms.join(" + ") : "0";
  }

  // Проверка неприводимости многочлена g(x) над GF(p)
  function isIrreducible(g, p) {
    g = polyNorm(g, p);
    const deg = g.length - 1;
    if (deg < 1) return false;
    const maxD = Math.floor(deg / 2);
    for (let d = 1; d <= maxD; d++) {
      const total = Math.pow(p, d);
      for (let mask = 0; mask < total; mask++) {
        const cand = [];
        let cur = mask;
        for (let j = 0; j < d; j++) { cand.push(cur % p); cur = Math.floor(cur / p); }
        cand.push(1);
        const rem = polyDivMod(g, cand, p).r;
        if (rem.length === 1 && rem[0] === 0) return false;
      }
    }
    return true;
  }

  // Построение поля GF(p)[X]/(g(X)) и таблиц Кэли для сложения и умножения
  function polynomialFieldCayley(p, gCoeffs) {
    if (![2, 3, 5, 7].includes(p)) throw new Error("Допустимые характеристики: 2, 3, 5, 7.");
    const g = polyNorm(gCoeffs, p);
    if (!isIrreducible(g, p)) throw new Error("Многочлен g(x) приводим над GF(" + p + "). Требуется неприводимый.");
    const deg = g.length - 1;
    const size = Math.pow(p, deg);
    if (size > 64) throw new Error("Для компактного вывода таблиц Кэли требуется p^deg(g) ≤ 64.");
    const pyElements = [];
    function genTuple(prefix) {
      if (prefix.length === deg) {
        pyElements.push(polyNorm([...prefix].reverse(), p));
        return;
      }
      for (let d = 0; d < p; d++) genTuple(prefix.concat(d));
    }
    genTuple([]);
    const reduce = poly => polyDivMod(polyNorm(poly, p), g, p).r;
    const units = pyElements.filter(e => !(e.length === 1 && e[0] === 0));
    const addTable = pyElements.map(a => pyElements.map(b => reduce(polyAdd(a, b, p))));
    const mulTable = units.map(a => units.map(b => reduce(polyMul(a, b, p))));
    return { p, g, size, elements: pyElements, units, addTable, mulTable };
  }

  // Анализ эллиптической кривой над GF(p): точки, порядок точки и порядок над расширением
  function curveAnalyze(p, a, b, P, r) {
    if (p < 5 || !isPrime(p)) throw new Error("Характеристика p должна быть простым числом больше 3.");
    const disc = mod(4 * a * a * a + 27 * b * b, p);
    if (disc === 0) throw new Error("Кривая вырожденная: 4a³ + 27b² ≡ 0 (mod p).");
    if (r < 1) throw new Error("Степень расширения r должна быть не меньше 1.");

    const contains = pt => {
      if (pt === null) return true;
      const [x, y] = pt;
      return x >= 0 && x < p && y >= 0 && y < p && mod(y * y - (x * x * x + a * x + b), p) === 0;
    };

    const addition = (left, right) => {
      if (!contains(left) || !contains(right)) throw new Error("Точки должны принадлежать кривой.");
      if (left === null) return right;
      if (right === null) return left;
      const [x, y] = left, [u, v] = right;
      if (x === u && mod(y + v, p) === 0) return null;
      const [top, bot] = (x === u && y === v) ? [3 * x * x + a, 2 * y] : [v - y, u - x];
      const slope = mod(top * inverseMod(bot, p), p);
      const nx = mod(slope * slope - x - u, p);
      return [nx, mod(slope * (x - nx) - y, p)];
    };

    const multiply = (n, pt) => {
      let res = null, cur = pt, k = n;
      while (k > 0) {
        if (k & 1) res = addition(res, cur);
        cur = addition(cur, cur);
        k >>= 1;
      }
      return res;
    };

    const rootsMap = new Map();
    for (let y = 0; y < p; y++) {
      const sq = (y * y) % p;
      if (!rootsMap.has(sq)) rootsMap.set(sq, []);
      rootsMap.get(sq).push(y);
    }
    const points = [null];
    for (let x = 0; x < p; x++) {
      const rhs = mod(x * x * x + a * x + b, p);
      const ys = rootsMap.get(rhs) || [];
      for (const y of ys) points.push([x, y]);
    }
    const curveOrder = points.length;
    if (P !== null && !contains(P)) throw new Error(`Точка (${P[0]}, ${P[1]}) не принадлежит кривой.`);

    let ptOrder = curveOrder;
    for (const q of new Set(trialFactors(ptOrder))) {
      while (ptOrder % q === 0 && multiply(Math.floor(ptOrder / q), P) === null) {
        ptOrder = Math.floor(ptOrder / q);
      }
    }

    const trace = p + 1 - curveOrder;
    if (trace * trace > 4 * p) throw new Error("Нарушена граница Хассе.");
    let prev = 2n, curr = BigInt(trace);
    const traces = [2n, curr];
    for (let k = 2; k <= r; k++) {
      const next = BigInt(trace) * curr - BigInt(p) * prev;
      prev = curr; curr = next;
      traces.push(curr);
    }
    const extOrder = (BigInt(p) ** BigInt(r) + 1n - curr).toString();
    return { p, a, b, disc, points, curveOrder, P, ptOrder, trace, r, sr: curr.toString(), traces: traces.map(String), extOrder };
  }

  // Линейный конгруэнтный генератор и проверка условий теоремы Халла–Добелла
  function lcgAnalyze(a, c, m, seed) {
    if (m < 2) throw new Error("Модуль должен быть не меньше 2.");
    const primes = [...new Set(trialFactors(m))];
    const cond1 = extendedGcd(c, m).d === 1;
    const cond2 = primes.every(q => mod(a - 1, q) === 0);
    const cond3 = m % 4 !== 0 || mod(a - 1, 4) === 0;
    const indices = new Map();
    const sequence = [];
    let state = mod(seed, m);
    while (!indices.has(state)) {
      indices.set(state, sequence.length);
      sequence.push(state);
      state = mod(a * state + c, m);
    }
    const preperiod = indices.get(state);
    const period = sequence.length - preperiod;
    return {
      a, c, m, seed, primes,
      conditions: [cond1, cond2, cond3],
      fullPeriod: cond1 && cond2 && cond3,
      sequence, preperiod, period, repeatValue: state,
    };
  }

  return {
    mod, isqrt, extendedGcd, eratosthenes, atkin, isPrime,
    trialFactors, fermatDivisor, pollardDivisor, factorize, canonicalText,
    totient, inverseMod, linearCongruence, chineseRemainders, powerMod,
    primitiveRoot, reducedResidues, powerCongruence, exponentialCongruence,
    legendre, jacobi, residueGroup, elementOrders, groupDecomposition,
    polyNorm, polyAdd, polySub, polyMul, polyDivMod, polyExtendedGcd, polyText,
    isIrreducible, polynomialFieldCayley, curveAnalyze, lcgAnalyze,
  };
});
