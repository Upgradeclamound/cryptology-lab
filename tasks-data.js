window.CRYPTO_TASKS_DATA = [
  {
    "id": 1,
    "title": "Нахождение НОД и его линейного разложения по расширенному алгоритму Евклида",
    "theory": [
      "Всякое целое число, делящее целые числа a и b, называется их общим делителем, а наибольший из общих делителей – наибольшим общим делителем НОД(a, b) или (a, b). Алгоритм Евклида опирается на основную теорему деления с остатком a = bq + r (0 ≤ r < b) и свойство (a, b) = (b, r): на каждом шаге пара (r_{j−2}, r_{j−1}) заменяется на (r_{j−1}, r_j) до получения нулевого остатка r_n = 0; последний ненулевой остаток r_{n−1} равен НОД(a, b).",
      "Согласно теореме о линейном разложении НОД, для любых целых a и b существуют целые u и v такие, что d = (a, b) = au + bv (в частности, числа a и b взаимно просты тогда и только тогда, когда au + bv = 1). В расширенном алгоритме Евклида одновременно с остатками r_j = r_{j−2} − q_j r_{j−1} ведутся последовательности x_j = x_{j−2} − q_j x_{j−1} и y_j = y_{j−2} − q_j y_{j−1} с начальными значениями x_{−1} = 1, y_{−1} = 0 (для a) и x_0 = 0, y_0 = 1 (для b), так что на каждом шаге r_j = a x_j + b y_j. При завершении цикла u = x_{n−1}, v = y_{n−1}, а для отрицательных аргументов знаки коэффициентов корректируются."
    ],
    "formulas": [
      "r_j = r_{j−2) − q_j r_{j−1),    r_j = a x_j + b y_j,    x_j = x_{j−2) − q_j x_{j−1),    y_j = y_{j−2) − q_j y_{j−1)",
      "d = (a, b) = au + bv,    u = x_{n−1),    v = (d − au)/(b)"
    ],
    "conclusion": "Реализованная функция за один проход вычисляет НОД и коэффициенты линейного разложения u, v для произвольных целых чисел, включая отрицательные. Соотношение au + bv = d лежит в основе обращения элементов, решения линейных сравнений и китайского алгоритма в заданиях 5–7.",
    "codeBlocks": [
      {
        "name": "integers.extended_gcd",
        "code": "def extended_gcd(a, b):\n    # Расширенный алгоритм Евклида: возвращает НОД и коэффициенты Безу x, y\n    previous, current = abs(a), abs(b)\n    x, next_x, y, next_y = 1, 0, 0, 1\n    while current:\n        quotient, remainder = divmod(previous, current)\n        previous, current = current, remainder\n        x, next_x = next_x, x - quotient * next_x\n        y, next_y = next_y, y - quotient * next_y\n    return previous, -x if a < 0 else x, -y if b < 0 else y"
      }
    ]
  },
  {
    "id": 2,
    "title": "Поиск простых чисел до числа n (решета Эратосфена и Аткина)",
    "theory": [
      "Натуральное число p > 1 называется простым, если оно не имеет других натуральных делителей, кроме 1 и p; множество простых чисел бесконечно. Базовые свойства простых чисел: если (p, a) ≠ 1, то p ∣ a; если p ∣ ab, то p ∣ a либо p ∣ b. Решето Эратосфена последовательно исключает составные числа на отрезке от 2 до n: для каждого невычеркнутого простого p ≤ √n помечаются составными все кратные p, начиная с p², поскольку меньшие кратные уже содержат меньший простой делитель.",
      "Решето Аткина классифицирует нечётные числа по остаткам от деления на 12 и подсчитывает чётность числа решений трёх квадратичных форм в натуральных x и y (для третьей формы x > y). Каждое решение переключает отметку простоты соответствующего кандидата. Затем из отмеченных кандидатов исключаются кратные квадратов простых чисел p², а числа 2 и 3 добавляются отдельно."
    ],
    "formulas": [
      "4x^2 + y^2 ≡ 1, 5;    3x^2 + y^2 ≡ 7;    3x^2 − y^2 ≡ 11    (mod 12)"
    ],
    "conclusion": "Оба алгоритма возвращают полностью совпадающие списки простых чисел на всех контрольных границах. Полученные списки простых чисел используются для проверки разложения на простые множители в задании 3.",
    "codeBlocks": [
      {
        "name": "integers.eratosthenes",
        "code": "def eratosthenes(limit):\n    # Поиск простых чисел до limit решетом Эратосфена\n    if limit < 2:\n        return []\n    marked = [True] * (limit + 1)\n    for prime in range(2, isqrt(limit) + 1):\n        if marked[prime]:\n            for multiple in range(prime * prime, limit + 1, prime):\n                marked[multiple] = False\n    return [n for n in range(2, limit + 1) if marked[n]]"
      },
      {
        "name": "integers.atkin",
        "code": "def atkin(limit):\n    # Поиск простых чисел до limit решетом Аткина\n    if limit < 2:\n        return []\n    marked = [False] * (limit + 1)\n    for x in range(1, isqrt(limit) + 1):\n        for y in range(1, isqrt(limit) + 1):\n            for n, residues in (\n                (4 * x * x + y * y, (1, 5)),\n                (3 * x * x + y * y, (7,)),\n                (3 * x * x - y * y if x > y else 0, (11,)),\n            ):\n                if n <= limit and n % 12 in residues:\n                    marked[n] = not marked[n]\n    for n in range(5, isqrt(limit) + 1):\n        if marked[n]:\n            for multiple in range(n * n, limit + 1, n * n):\n                marked[multiple] = False\n    return [n for n in (2, 3) if n <= limit] + [\n        n for n in range(5, limit + 1) if marked[n]\n    ]"
      }
    ]
  },
  {
    "id": 3,
    "title": "Каноническое разложение числа на простые множители",
    "theory": [
      "По основной теореме арифметики всякое целое число a > 1 разложимо в произведение простых множителей, и такое разложение единственно с точностью до порядка следования множителей. Группируя одинаковые простые сомножители, получают каноническое разложение a = p₁^{k₁} · p₂^{k₂} · … · p_s^{k_s}. В методе пробных делений последовательно извлекаются делители d, пока d² ≤ n; если после цикла остаток больше 1, он сам является простым.",
      "Дополнительно реализованы два алгоритма факторизации для нечётных составных чисел. Метод Ферма ищет представление числа n в виде разности квадратов u² − v² = (u − v)(u + v), что эффективно при близких делителях. Вероятностный ρ-метод Полларда строит последовательность по модулю n, находит цикл двумя указателями и вычисляет (slow − fast, n). Найденные составные делители раскладываются далее; если за отведённый лимит шагов делитель не найден, используется переход на пробные деления."
    ],
    "formulas": [
      "a = p_1^{k_1) p_2^{k_2) … p_s^{k_s),    n = u^2 − v^2 = (u − v)(u + v)"
    ],
    "conclusion": "Пробные деления, метод Ферма и ρ-метод Полларда дают тождественные канонические разложения. В ρ-методе задействован алгоритм Евклида из задания 1, а множество различных простых делителей напрямую используется для расчёта функции Эйлера в задании 4.",
    "codeBlocks": [
      {
        "name": "integers.trial_factors",
        "code": "def trial_factors(n):\n    # Разложение на простые множители методом пробных делений\n    if n < 1:\n        raise ValueError(\"Для факторизации требуется n ≥ 1.\")\n    factors, divisor = [], 2\n    while divisor * divisor <= n:\n        while n % divisor == 0:\n            factors.append(divisor)\n            n //= divisor\n        divisor += 1 if divisor == 2 else 2\n    if n > 1:\n        factors.append(n)\n    return factors"
      },
      {
        "name": "integers.fermat_divisor",
        "code": "def fermat_divisor(n, steps=2048):\n    # Поиск нетривиального делителя через разность квадратов (метод Ферма)\n    if n < 2:\n        return None\n    if n % 2 == 0:\n        return 2\n    start = isqrt(n - 1) + 1\n    for u in range(start, start + steps):\n        difference = u * u - n\n        v = isqrt(difference)\n        if v * v == difference and u - v > 1:\n            return u - v\n    return None"
      },
      {
        "name": "integers.pollard_divisor",
        "code": "def pollard_divisor(n, steps=2048):\n    # Поиск нетривиального делителя ро-методом Полларда\n    if n < 2:\n        return None\n    if n % 2 == 0:\n        return 2\n    for constant in range(1, 13):\n        slow = fast = 2\n        for _ in range(steps):\n            slow = (slow * slow + constant) % n\n            fast = (fast * fast + constant) % n\n            fast = (fast * fast + constant) % n\n            divisor, _, _ = extended_gcd(slow - fast, n)\n            if 1 < divisor < n:\n                return divisor\n            if divisor == n:\n                break\n    return None"
      },
      {
        "name": "integers.factorize",
        "code": "def factorize(n, method=\"trial\"):\n    # Полное каноническое разложение числа выбранным методом\n    if n < 1:\n        raise ValueError(\"Для факторизации требуется n ≥ 1.\")\n    splitters = {\"fermat\": fermat_divisor, \"pollard\": pollard_divisor}\n    if method == \"trial\":\n        return trial_factors(n)\n    if method not in splitters:\n        raise ValueError(\"Методы: trial, fermat, pollard.\")\n    factors, remaining = [], [n] if n > 1 else []\n    while remaining:\n        value = remaining.pop()\n        if is_prime(value):\n            factors.append(value)\n            continue\n        divisor = splitters[method](value)\n        if divisor is None:\n            factors.extend(trial_factors(value))\n        else:\n            remaining.extend((divisor, value // divisor))\n    return sorted(factors)"
      }
    ]
  },
  {
    "id": 4,
    "title": "Расчёт функции Эйлера для модуля m",
    "theory": [
      "Функция Эйлера φ(m) равна количеству чисел ряда 0, 1, …, m − 1, взаимно простых с m, то есть числу классов вычетов в приведённой системе вычетов U(m). Для простого числа p выполняется φ(p) = p − 1, для степени простого числа – φ(p^k) = p^k − p^{k−1}, а для взаимно простых чисел a и b справедлива мультипликативность: (a, b) = 1 ⇒ φ(ab) = φ(a)φ(b).",
      "Из канонического разложения a = p₁^{k₁} · p₂^{k₂} · … · p_s^{k_s} и свойства мультипликативности следует общая формула вычисления φ(a) = a · ∏_{i=1}^s (1 − 1/p_i). Значение φ(m) определяет порядок мультипликативной группы U(m) = Z_m* и входит в теорему Эйлера a^{φ(m)} ≡ 1 (mod m) при (a, m) = 1."
    ],
    "formulas": [
      "φ(p) = p − 1,    φ(p^k) = p^k − p^{k−1),    φ(m) = m ∏_{i=1)^{s) (1 − (1)/(p_i))"
    ],
    "conclusion": "Алгоритм опирается на каноническое разложение из задания 3. Значение φ(m) задаёт мощность приведённой системы вычетов U(m) и используется в заданиях 5, 8, 9 и 12.",
    "codeBlocks": [
      {
        "name": "integers.totient",
        "code": "def totient(m):\n    # Вычисление функции Эйлера φ(m) по простым делителям модуля\n    result = m\n    for prime in set(trial_factors(m)):\n        result -= result // prime\n    return result"
      }
    ]
  },
  {
    "id": 5,
    "title": "Нахождение обратного элемента в кольце вычетов Z_m",
    "theory": [
      "Элемент u называется обратным к a по модулю m, если au ≡ 1 (mod m). Условие m ∣ (au − 1) равносильно существованию целого v такого, что au + mv = 1. Отсюда следует критерий обратимости: класс вычетов a обратим в Z_m тогда и только тогда, когда (a, m) = 1. Множество всех обратимых элементов в Z_m образует приведённую систему вычетов U(m) = {a ∈ Z_m : (a, m) = 1}, причём для простого p имеем U(p) = Z_p \\ {0}.",
      "Нахождение обратного элемента возможно двумя способами: (1) с помощью расширенного алгоритма Евклида из соотношения au + mv = 1, где искомый обратный равен u mod m; (2) по теореме Эйлера, так как из a^{φ(m)} ≡ 1 (mod m) следует u ≡ a^{φ(m)−1} (mod m). В программной реализации выбран первый способ, не требующий факторизации модуля m."
    ],
    "formulas": [
      "au ≡ 1 (mod m) ⇔ au + mv = 1 ⇔ (a, m) = 1,    u ≡ a^{φ(m)−1) (mod m)"
    ],
    "conclusion": "Обращение вычетов сведено к одному вызову расширенного алгоритма Евклида из задания 1. Эта операция используется при решении сравнений, делении многочленов над полем GF(p) и сложении точек на эллиптической кривой.",
    "codeBlocks": [
      {
        "name": "integers.inverse_mod",
        "code": "def inverse_mod(a, m):\n    # Поиск обратного элемента a^(-1) mod m через коэффициенты Безу\n    if m < 2:\n        raise ValueError(\"Модуль должен быть не меньше 2.\")\n    divisor, coefficient, _ = extended_gcd(a, m)\n    return coefficient % m if divisor == 1 else None"
      }
    ]
  },
  {
    "id": 6,
    "title": "Решение линейных сравнений для простого и составного модуля m",
    "theory": [
      "Решением линейного сравнения ax ≡ b (mod m) называется класс вычетов по модулю m, каждый элемент которого удовлетворяет сравнению. Если (a, m) = 1 (в частности, при простом модуле m и a ≢ 0 (mod m)), то существует обратный элемент u: au ≡ 1 (mod m). Умножая обе части сравнения на u, получают единственное решение по модулю m: x ≡ bu (mod m), то есть x = bu + mk (k ∈ Z).",
      "Если (a, m) = d > 1, то сравнение ax ≡ b (mod m) разрешимо тогда и только тогда, когда d ∣ b. Разделив обе части сравнения и модуль на d, переходят к эквивалентному сравнению a₁x ≡ b₁ (mod m₁) с a₁ = a/d, b₁ = b/d, m₁ = m/d и (a₁, m₁) = 1, имеющему единственное решение x₁ по модулю m₁. По исходному модулю m сравнение имеет ровно d решений: x₁, x₁ + m₁, x₁ + 2m₁, …, x₁ + (d − 1)m₁."
    ],
    "formulas": [
      "d = (a, m),    d ∣ b,    a_1 x ≡ b_1 (mod m_1),    x_j = x_1 + j m_1,    0 ≤ j < d"
    ],
    "conclusion": "Решение линейного сравнения напрямую использует обращение вычетов из задания 5 после сокращения на d = (a, m). Этот механизм служит базовым шагом для объединения сравнений системы в задании 7.",
    "codeBlocks": [
      {
        "name": "integers.linear_congruence",
        "code": "def linear_congruence(a, b, m):\n    # Решение линейного сравнения ax ≡ b (mod m)\n    if m < 2:\n        raise ValueError(\"Модуль должен быть не меньше 2.\")\n    divisor, coefficient, _ = extended_gcd(a, m)\n    if b % divisor:\n        return []\n    step = m // divisor\n    first = (b // divisor) * coefficient % step\n    return [first + i * step for i in range(divisor)]"
      }
    ]
  },
  {
    "id": 7,
    "title": "Решение системы сравнений китайским алгоритмом",
    "theory": [
      "Согласно китайской теореме об остатках, если модули m₁, m₂, …, m_n попарно взаимно просты, то система сравнений x ≡ b_i (mod m_i) (i = 1, …, n) имеет единственное решение по модулю M = m₁·m₂·…·m_n, которое вычисляется по формуле x ≡ ∑_{i=1}^n b_i M_i y_i (mod M), где M_i = M/m_i, а y_i = M_i⁻¹ mod m_i.",
      "Для пары сравнений x ≡ a (mod m) и x ≡ b (mod n) подстановка x = a + mk во второе сравнение даёт линейное сравнение mk ≡ b − a (mod n), которое разрешимо тогда и только тогда, когда (m, n) ∣ (b − a). При (m, n) = 1 и mu + nv = 1 решение имеет вид x = avn + bum + mnt. Последовательное попарное объединение сравнений по модулю НОК(m, n) реализует обобщённый китайский алгоритм, работающий как для взаимно простых, так и для имеющих общие делители модулей."
    ],
    "formulas": [
      "M = ∏_{i=1)^{n) m_i,    M_i = (M)/(m_i),    y_i ≡ M_i^{−1) (mod m_i),    x = [∑_{i=1)^{n) b_i M_i y_i] (mod M)",
      "x ≡ a (mod m),    x ≡ b (mod n)    ⇒    mk ≡ b − a (mod n),    (m, n) ∣ (b − a)"
    ],
    "conclusion": "Сведение каждой пары сравнений к линейному сравнению из задания 6 позволило обобщить классический китайский алгоритм на случай произвольных модулей с автоматической проверкой совместности.",
    "codeBlocks": [
      {
        "name": "integers.chinese_remainders",
        "code": "def chinese_remainders(congruences):\n    # Решение системы сравнений по обобщённому китайскому алгоритму\n    residue, modulus = 0, 1\n    for target, next_modulus in congruences:\n        if next_modulus < 2:\n            raise ValueError(\"Модули должны быть не меньше 2.\")\n        common, coefficient, _ = extended_gcd(modulus, next_modulus)\n        difference = target - residue\n        if difference % common:\n            return None\n        step = next_modulus // common\n        offset = (difference // common) * coefficient % step\n        residue += modulus * offset\n        modulus *= step\n    return residue, modulus"
      }
    ]
  },
  {
    "id": 8,
    "title": "Нахождение вычета степени по модулю m (для простого и составного m)",
    "theory": [
      "Для нахождения вычета a^k (mod p) по простому модулю p при (a, p) = 1 и k > p − 1 применяется малая теорема Ферма a^{p−1} ≡ 1 (mod p): показатель делится с остатком на p − 1, k = (p − 1)q + r (0 ≤ r < p − 1), откуда a^k ≡ a^r (mod p). При составном модуле m = p₁p₂…p_n задачу можно свести к системе сравнений x ≡ a^{r_i} (mod p_i) с r_i = k mod (p_i − 1) при (a, p_i) = 1 (и 0 при p_i ∣ a) с последующим применением китайской теоремы об остатках, либо при (a, m) = 1 сократить показатель по теореме Эйлера a^{φ(m)} ≡ 1 (mod m).",
      "В универсальной программной реализации используется метод двоичного возведения в степень (повторного возведения в квадрат по модулю m): показатель k представляется в двоичной системе k = ∑ ε_i 2^i, текущее основание последовательно возводится в квадрат по модулю m, а при ε_i = 1 домножается на накопленный результат. Метод требует O(log k) умножений и корректно работает для любого простого и составного модуля m, включая случай (a, m) > 1."
    ],
    "formulas": [
      "k = (p − 1)q + r    ⇒    a^k ≡ a^r (mod p)    при (a, p) = 1",
      "k = ∑_i ε_i 2^i,    a^k ≡ ∏_i (a^{2^i))^{ε_i) (mod m)"
    ],
    "conclusion": "Двоичное возведение в степень вычисляет вычет a^k mod m за логарифмическое число операций для простых и составных модулей без необходимости предварительной факторизации m. Эта функция является базовой в заданиях 9–12.",
    "codeBlocks": [
      {
        "name": "integers.power_mod",
        "code": "def power_mod(base, exponent, modulus):\n    # Быстрое двоичное возведение в степень по модулю\n    if modulus < 2 or exponent < 0:\n        raise ValueError(\"Требуются m ≥ 2 и k ≥ 0.\")\n    result, base = 1, base % modulus\n    while exponent:\n        if exponent % 2:\n            result = result * base % modulus\n        base = base * base % modulus\n        exponent //= 2\n    return result"
      }
    ]
  },
  {
    "id": 9,
    "title": "Нахождение первообразного корня и формирование приведённой системы вычетов",
    "theory": [
      "Для (a, m) = 1 говорят, что число a принадлежит показателю δ по модулю m, если δ – наименьшее натуральное число, для которого a^δ ≡ 1 (mod m). Числа a⁰, a¹, …, a^{δ−1} попарно несравнимы по модулю m, и δ ∣ φ(m). Число a, принадлежащее показателю δ = φ(m), называется первообразным корнем (образующим элементом группы U(m) = Z_m*). Первообразные корни существуют тогда и только тогда, когда m ∈ {2, 4, p^k, 2p^k}, где p – нечётное простое, k ≥ 1 (в частности, по любому простому модулю p первообразный корень существует).",
      "Критерий проверки: пусть c = φ(m) и p₁, p₂, …, p_k – различные простые делители числа c. Число a с (a, m) = 1 является первообразным корнем по модулю m тогда и только тогда, когда a^{c/p_i} ≢ 1 (mod m) для всех i = 1, …, k. Последовательные степени a⁰, a¹, …, a^{φ(m)−1} по модулю m формируют приведённую систему вычетов U(m). При отсутствии первообразного корня программа формирует U(m) напрямую по условию (a, m) = 1."
    ],
    "formulas": [
      "c = φ(m),    a^{c/p_i) ≢ 1 (mod m)    для всех простых p_i ∣ c,    U(m) = {a^0, a^1, …, a^{φ(m)−1))"
    ],
    "conclusion": "Реализация объединяет критерий существования первообразных корней, факторизацию (задание 3), функцию Эйлера (задание 4) и модульное возведение в степень (задание 8), корректно формируя U(m) для циклических и нециклических модулей.",
    "codeBlocks": [
      {
        "name": "integers.primitive_root",
        "code": "def primitive_root(m):\n    # Поиск наименьшего первообразного корня с проверкой критерия Гаусса\n    if m < 2:\n        raise ValueError(\"Модуль должен быть не меньше 2.\")\n    if m not in (2, 4):\n        odd = m // 2 if m % 2 == 0 else m\n        if odd % 2 == 0 or len(set(trial_factors(odd))) != 1:\n            return None\n    order = totient(m)\n    divisors = set(trial_factors(order))\n    for candidate in range(1, m):\n        if extended_gcd(candidate, m)[0] != 1:\n            continue\n        if all(power_mod(candidate, order // q, m) != 1 for q in divisors):\n            return candidate\n    return None"
      },
      {
        "name": "integers.reduced_residues",
        "code": "def reduced_residues(m):\n    # Построение приведённой системы вычетов (степенями первообразного корня при его наличии)\n    root = primitive_root(m)\n    if root is None:\n        return None, [a for a in range(1, m) if extended_gcd(a, m)[0] == 1]\n    return root, [power_mod(root, k, m) for k in range(totient(m))]"
      }
    ]
  },
  {
    "id": 10,
    "title": "Решение степенного и показательного сравнений",
    "theory": [
      "Если a – первообразный корень по модулю m (δ = φ(m)), то для любого b с (b, m) = 1 единственным образом определён индекс (дискретный логарифм) γ = ind_a b (0 ≤ γ ≤ δ − 1) из условия a^γ ≡ b (mod m). Индексы переводят умножение и возведение в степень в сложение и умножение по модулю δ: ind(bc) ≡ ind b + ind c (mod δ), ind(b^n) ≡ n·ind b (mod δ). Тем самым степенное сравнение x^n ≡ b (mod m) сводится к линейному сравнению n·ind x ≡ ind b (mod δ), которое разрешимо тогда и только тогда, когда d = (n, δ) делит ind b.",
      "Для произвольных (в том числе составных и нециклических) модулей степенное сравнение x^k ≡ b (mod m) решается полным перебором классов вычетов x ∈ {0, 1, …, m − 1}, а показательное сравнение a^k ≡ b (mod m) – построением орбиты степеней a⁰, a¹, a², … по модулю m до первого повторения. Если b встречается до входа в цикл, решение единственно; если b лежит в цикле длины T, решения образуют серию k = k₀ + T·t (t = 0, 1, …)."
    ],
    "formulas": [
      "a^γ ≡ b (mod m) ⇔ γ = ind_a b,    x^n ≡ b (mod m) ⇒ n·ind x ≡ ind b (mod δ)"
    ],
    "conclusion": "Совмещение индексной теории с анализом цикла степеней позволяет точно описать множество решений как степенных, так и показательных сравнений для любых модулей, включая необратимые основания с предпериодом.",
    "codeBlocks": [
      {
        "name": "integers.power_congruence",
        "code": "def power_congruence(exponent, target, m):\n    # Решение степенного сравнения x^k ≡ b (mod m) перебором вычетов\n    if m < 2 or exponent < 1:\n        raise ValueError(\"Требуются m ≥ 2 и k ≥ 1.\")\n    return [x for x in range(m) if power_mod(x, exponent, m) == target % m]"
      },
      {
        "name": "integers.exponential_congruence",
        "code": "def exponential_congruence(base, target, m):\n    # Решение показательного сравнения a^k ≡ b (mod m) с выделением цикла\n    if m < 2:\n        raise ValueError(\"Модуль должен быть не меньше 2.\")\n    indices, value = {}, 1\n    while value not in indices:\n        indices[value] = len(indices)\n        value = value * base % m\n    first = indices.get(target % m)\n    if first is None:\n        return None\n    cycle_start = indices[value]\n    return first, len(indices) - cycle_start if first >= cycle_start else None"
      }
    ]
  },
  {
    "id": 11,
    "title": "Вычисление символов Лежандра и Якоби",
    "theory": [
      "Число a называется квадратичным вычетом по нечётному простому модулю p, если сравнение x² ≡ a (mod p) разрешимо, и квадратичным невычетом в противном случае. Символ Лежандра (a/p) равен 1 для квадратичных вычетов, −1 для невычетов и 0 при a ≡ 0 (mod p). Среди чисел 1, 2, …, p − 1 ровно половина являются квадратичными вычетами (чётные степени первообразного корня). Основные свойства: мультипликативность (ab/p) = (a/p)(b/p), критерий Эйлера (a/p) ≡ a^{(p−1)/2} (mod p), значения (−1/p) = (−1)^{(p−1)/2} и квадратичный закон взаимности (q/p) = (−1)^{((p−1)/2)·((q−1)/2)} (p/q).",
      "Для нечётного натурального m = p₁ p₂ … p_s символ Якоби определяется как произведение символов Лежандра (a/m) = (a/p₁)(a/p₂)…(a/p_s) и удовлетворяет обобщённому закону квадратичной взаимности (n/m) = (−1)^{((m−1)/2)·((n−1)/2)} (m/n). Важная особенность: если (a/m) = −1, то a обязательно является квадратичным невычетом по модулю m, тогда как из (a/m) = 1 квадратичность a не следует. Программа вычисляет символ Лежандра по критерию Эйлера, а символ Якоби – по закону взаимности без факторизации m."
    ],
    "formulas": [
      "((a)/(p)) ≡ a^{(p−1)/2) (mod p),    ((q)/(p)) = (−1)^{(p−1)/(2)·(q−1)/(2)) ((p)/(q))",
      "((a)/(m)) = ((a)/(p_1))((a)/(p_2))…((a)/(p_s)),    ((n)/(m)) = (−1)^{(m−1)/(2)·(n−1)/(2)) ((m)/(n))"
    ],
    "conclusion": "Оба символа вычисляются без разложения модуля на множители. Пример (2/15) = 1 наглядно подтверждает различие в интерпретации символов Лежандра и Якоби.",
    "codeBlocks": [
      {
        "name": "integers.legendre",
        "code": "def legendre(a, p):\n    # Вычисление символа Лежандра по критерию Эйлера\n    if p < 3 or not is_prime(p):\n        raise ValueError(\"Знаменатель должен быть нечётным простым.\")\n    value = power_mod(a, (p - 1) // 2, p)\n    return -1 if value == p - 1 else value"
      },
      {
        "name": "integers.jacobi",
        "code": "def jacobi(a, n):\n    # Вычисление символа Якоби без разложения n на множители\n    if n < 1 or n % 2 == 0:\n        raise ValueError(\"Знаменатель должен быть положительным нечётным.\")\n    a %= n\n    sign = 1\n    while a:\n        while a % 2 == 0:\n            a //= 2\n            if n % 8 in (3, 5):\n                sign = -sign\n        if a % 4 == n % 4 == 3:\n            sign = -sign\n        a, n = n % a, a\n    return sign if n == 1 else 0"
      }
    ]
  },
  {
    "id": 12,
    "title": "Нахождение порядка всех элементов в группах Z_m+ и Z_m*",
    "theory": [
      "Порядком ord a элемента a конечной группы G называется наименьшее натуральное число n такое, что a^n = e (в аддитивной записи n·a = 0, в мультипликативной a^n = 1). Порядок группы |Z_m+| = m, а |Z_m*| = |U(m)| = φ(m). По фундаментальному свойству конечных групп порядок любого элемента делит порядок группы |G|, причём a^{|G|} = e, а порядок степени равен ord(a^k) = δ / (k, δ), где δ = ord a.",
      "В аддитивной группе Z_m+ для простого m каждый ненулевой элемент имеет порядок m; для составного m при (a, m) = 1 порядок равен m, а в общем случае из условия k·a ≡ 0 (mod m) следует ord₊(a) = m / (a, m). В мультипликативной группе Z_m* порядок каждого элемента делит |Z_m*| = φ(m), поэтому алгоритм стартует с d = φ(m) и последовательно делит d на простые делители φ(m), пока сохраняется a^{d/q} ≡ 1 (mod m)."
    ],
    "formulas": [
      "|Z_m^{+)| = m,    |Z_m^{*)| = φ(m),    ord_{+)(a) = (m)/((a, m)),    ord_{×)(a) ∣ φ(m)"
    ],
    "conclusion": "Вычисление порядков повторно использует НОД (задание 1), факторизацию (задание 3) и возведение в степень по модулю (задание 8). Порядки элементов задают размеры циклических подгрупп в задании 13.",
    "codeBlocks": [
      {
        "name": "algebra.residue_group",
        "code": "def residue_group(m, multiplication):\n    # Формирование множества элементов, нейтрального элемента и операции для Zm+ или Zm*\n    if m < 2:\n        raise ValueError(\"Модуль должен быть не меньше 2.\")\n    if multiplication:\n        members = [a for a in range(1, m) if extended_gcd(a, m)[0] == 1]\n        return members, 1, lambda a, b: a * b % m\n    return list(range(m)), 0, lambda a, b: (a + b) % m"
      },
      {
        "name": "algebra.element_orders",
        "code": "def element_orders(m, multiplication):\n    # Вычисление порядков всех элементов группы Zm+ или Zm*\n    members, _, _ = residue_group(m, multiplication)\n    if not multiplication:\n        return {a: m // extended_gcd(a, m)[0] for a in members}\n    group_order = len(members)\n    divisors = set(trial_factors(group_order))\n    orders = {}\n    for a in members:\n        order = group_order\n        for prime in divisors:\n            while order % prime == 0 and power_mod(a, order // prime, m) == 1:\n                order //= prime\n        orders[a] = order\n    return orders"
      }
    ]
  },
  {
    "id": 13,
    "title": "Разложение групп Z_m+ и Z_m* на подгруппы и смежные классы",
    "theory": [
      "Подгруппа H ⊆ G – непустое подмножество, само являющееся группой относительно операции G. Каждый элемент a ∈ G порождает циклическую подгруппу ⟨a⟩ порядка ord a (из кратных k·a в Z_m+ или степеней a^k в Z_m*). Чтобы перечислить все подгруппы конечной абелевой группы G (включая нециклические, например Z₈*), алгоритм начинает с тривиальной подгруппы {e} и итеративно строит замыкания уже найденных подгрупп с циклическими подгруппами остальных элементов.",
      "Для каждой подгруппы H ⊆ G строится разбиение группы на смежные классы. Поскольку группы Z_m+ и Z_m* абелевы, левые и правые смежные классы совпадают (a + H = H + a, aH = Ha). Смежные классы попарно не пересекаются, имеют одинаковую мощность |H|, а их число равно индексу подгруппы |G : H| = |G| / |H| (теорема Лагранжа)."
    ],
    "formulas": [
      "a + H = {a + h ∣ h ∈ H),    aH = {a·h ∣ h ∈ H),    |G : H| = (|G|)/(|H|)"
    ],
    "conclusion": "Алгоритм строит полную решётку подгрупп и смежных классов для обеих групп вычетов, в том числе выделяет все три различные подгруппы порядка 2 в нециклической группе Z₈*.",
    "codeBlocks": [
      {
        "name": "algebra.cyclic_subgroup",
        "code": "def cyclic_subgroup(generator, identity, combine):\n    # Построение циклической подгруппы по заданному образующему элементу\n    members, current = {identity}, generator\n    while current != identity:\n        members.add(current)\n        current = combine(current, generator)\n    return members"
      },
      {
        "name": "algebra.all_subgroups",
        "code": "def all_subgroups(members, identity, combine):\n    # Перечисление всех подгрупп конечной абелевой группы\n    cycles = {a: cyclic_subgroup(a, identity, combine) for a in members}\n    trivial = frozenset({identity})\n    known, pending = {trivial}, [trivial]\n    while pending:\n        subgroup = pending.pop()\n        for a in members:\n            if a in subgroup:\n                continue\n            larger = frozenset(combine(h, v) for h in subgroup for v in cycles[a])\n            if larger not in known:\n                known.add(larger)\n                pending.append(larger)\n    return sorted((tuple(sorted(h)) for h in known), key=lambda h: (len(h), h))"
      },
      {
        "name": "algebra.cosets",
        "code": "def cosets(subgroup, members, combine):\n    # Разбиение группы на смежные классы по подгруппе\n    remaining, partition = set(members), []\n    while remaining:\n        representative = min(remaining)\n        part = {combine(representative, h) for h in subgroup}\n        partition.append(tuple(sorted(part)))\n        remaining.difference_update(part)\n    return partition"
      },
      {
        "name": "algebra.group_decomposition",
        "code": "def group_decomposition(m, multiplication):\n    # Все подгруппы и соответствующие им смежные классы для Zm+ или Zm*\n    members, identity, combine = residue_group(m, multiplication)\n    return [\n        (h, cosets(h, members, combine))\n        for h in all_subgroups(members, identity, combine)\n    ]"
      }
    ]
  },
  {
    "id": 14,
    "title": "Нахождение НОД и линейного разложения многочленов над полем GF(p)",
    "theory": [
      "В кольце многочленов F[X] над простым полем F = GF(p) (p ∈ {2, 3, 5, 7}) степень многочлена deg f(X) определяется как наибольший показатель d при ненулевом коэффициенте a_d ≠ 0; многочлен называется нормированным, если a_d = 1. Поскольку всякий ненулевой элемент поля GF(p) обратим, определено деление многочленов с остатком: f(X) = q(X)·g(X) + r(X), где deg r(X) < deg g(X).",
      "Наибольшим общим делителем многочленов f(X) и g(X) называется нормированный многочлен m(X) наибольшей степени, делящий оба многочлена. Линейное разложение НОД имеет вид m(X) = u(X)·f(X) + v(X)·g(X) и находится расширенным алгоритмом Евклида по тем же рекуррентным формулам x_j = x_{j−2} − q_j x_{j−1}, y_j = y_{j−2} − q_j y_{j−1}, с нормировкой итогового остатка и коэффициентов u(X), v(X) на обратный к старшему коэффициенту. Если НОД(f(X), g(X)) = e(X) = 1, то u(X) является обратным к f(X) по модулю g(X)."
    ],
    "formulas": [
      "f(X) = q(X) g(X) + r(X),    deg r(X) < deg g(X),    m(X) = u(X) f(X) + v(X) g(X)"
    ],
    "conclusion": "Арифметика кольца GF(p)[X] переносит расширенный алгоритм Евклида с целых чисел на многочлены, используя обращение коэффициентов из задания 5. Деление многочленов с остатком применяется при построении конечного поля в задании 15.",
    "codeBlocks": [
      {
        "name": "algebra.poly_divmod",
        "code": "def poly_divmod(a, b, p):\n    # Деление многочленов с остатком в кольце GF(p)[X]\n    if b == (0,):\n        raise ValueError(\"Деление на нулевой многочлен.\")\n    quotient = [0] * max(1, len(a) - len(b) + 1)\n    inverse = inverse_mod(b[-1], p)\n    while a != (0,) and len(a) >= len(b):\n        shift = len(a) - len(b)\n        coefficient = a[-1] * inverse % p\n        quotient[shift] = coefficient\n        term = (0,) * shift + poly_scale(b, coefficient, p)\n        a = poly_subtract(a, term, p)\n    return polynomial(quotient, p), a"
      },
      {
        "name": "algebra.poly_extended_gcd",
        "code": "def poly_extended_gcd(a, b, p):\n    # Расширенный алгоритм Евклида для многочленов с приведением НОД к унитарному виду\n    if p not in (2, 3, 5, 7):\n        raise ValueError(\"Допустимые характеристики: 2, 3, 5, 7.\")\n    a, b = polynomial(a, p), polynomial(b, p)\n    u, next_u, v, next_v = (1,), (0,), (0,), (1,)\n    while b != (0,):\n        q, remainder = poly_divmod(a, b, p)\n        a, b = b, remainder\n        u, next_u = next_u, poly_subtract(u, poly_multiply(q, next_u, p), p)\n        v, next_v = next_v, poly_subtract(v, poly_multiply(q, next_v, p), p)\n    if a == (0,):\n        return (0,), (0,), (0,)\n    scale = inverse_mod(a[-1], p)\n    return tuple(poly_scale(poly, scale, p) for poly in (a, u, v))"
      }
    ]
  },
  {
    "id": 15,
    "title": "Построение конечного поля GF(p)[X]/(g(X)) и таблиц Кэли",
    "theory": [
      "Многочлен g(X) над полем F = GF(p) называется неприводимым (простым), если его нельзя представить в виде произведения многочленов меньшей степени над F. Отношение сравнимости f₁(X) ≡ f₂(X) (mod g(X)) задаёт классы эквивалентности, представителями которых служат остатки степени меньше n = deg g(X). Кольцо F[X]/g(X) многочленов по модулю неприводимого многочлена g(X) степени n является конечным полем порядка |F[X]/g(X)| = p^n.",
      "Для проверки неприводимости g(X) программа перебирает все нормированные многочлены степеней от 1 до ⌊n/2⌋ и проверяет отсутствие делителей без остатка. Операции сложения и умножения выполняются в GF(p)[X] с приведением по модулю g(X). Для проверки аксиом поля строятся таблицы Кэли аддитивной группы F⁺ (p^n элементов) и мультипликативной группы F* (p^n − 1 ненулевых элементов)."
    ],
    "formulas": [
      "F = GF(p)[X]/(g(X)),    |F[X]/g(X)| = p^n,    |F^{*)| = p^n − 1"
    ],
    "conclusion": "Построенные таблицы Кэли для GF(4) и GF(9) подтверждают замкнутость, коммутативность и обратимость всех ненулевых элементов конечного поля, опираясь на многочленное деление из задания 14.",
    "codeBlocks": [
      {
        "name": "algebra.is_irreducible",
        "code": "def is_irreducible(g, p):\n    # Проверка неприводимости многочлена g(x) над полем GF(p)\n    degree = len(g) - 1\n    if degree < 1:\n        return False\n    for d in range(1, degree // 2 + 1):\n        for coefficients in product(range(p), repeat=d):\n            if poly_divmod(g, coefficients + (1,), p)[1] == (0,):\n                return False\n    return True"
      },
      {
        "name": "algebra.PolynomialField.__post_init__",
        "code": "def __post_init__(self):\n    # Проверка характеристики поля и неприводимости модуля g(x)\n    if self.p not in (2, 3, 5, 7):\n        raise ValueError(\"Допустимые характеристики: 2, 3, 5, 7.\")\n    g = polynomial(self.g, self.p)\n    if not is_irreducible(g, self.p):\n        raise ValueError(\"Требуется неприводимый многочлен.\")\n    object.__setattr__(self, \"g\", g)"
      },
      {
        "name": "algebra.PolynomialField.elements",
        "code": "def elements(self):\n    # Все элементы поля (остатки степени меньше deg(g))\n    return [polynomial(a[::-1], self.p)\n            for a in product(range(self.p), repeat=len(self.g) - 1)]"
      },
      {
        "name": "algebra.PolynomialField.reduce",
        "code": "def reduce(self, a):\n    # Приведение многочлена по модулю g(x)\n    return poly_divmod(polynomial(a, self.p), self.g, self.p)[1]"
      },
      {
        "name": "algebra.PolynomialField.addition",
        "code": "def addition(self, a, b):\n    # Сложение элементов поля\n    return self.reduce(poly_add(a, b, self.p))"
      },
      {
        "name": "algebra.PolynomialField.multiplication",
        "code": "def multiplication(self, a, b):\n    # Умножение элементов поля с редукцией по g(x)\n    return self.reduce(poly_multiply(a, b, self.p))"
      },
      {
        "name": "algebra.cayley_tables",
        "code": "def cayley_tables(field):\n    # Таблицы Кэли для аддитивной (F+) и мультипликативной (F*) групп поля\n    elements = field.elements()\n    units = [a for a in elements if a != (0,)]\n    addition = [[field.addition(a, b) for b in elements] for a in elements]\n    multiplication = [[field.multiplication(a, b) for b in units] for a in units]\n    return (elements, addition), (units, multiplication)"
      }
    ]
  },
  {
    "id": 16,
    "title": "Эллиптическая кривая над GF(p), порядок кривой, порядок точки и расширение GF(pʳ)",
    "theory": [
      "Эллиптическая кривая над конечным полем F_p характеристики p > 3 задаётся уравнением Вейерштрасса y² = x³ + ax + b (a, b ∈ F_p) при условии гладкости (невырожденности) Δ = (4a³ + 27b²) mod p ≠ 0. По теореме Пуанкаре множество точек E_p(a, b) вместе с бесконечно удалённой точкой O образует абелеву группу по сложению, где O – нейтральный элемент, а противоположная точка к (x, y) равна (x, −y mod p). Для поиска всех точек для каждого x ∈ {0, …, p − 1} вычисляют x³ + ax + b (mod p) и сопоставляют со значениями y² (mod p); порядок кривой N₁ = 1 + ∑_{x=0}^{p−1} (число решений y² ≡ x³ + ax + b (mod p)) ≤ 2p + 1.",
      "Сложение неравных точек P = (x₁, y₁) и Q = (x₂, y₂) выполняется по формулам x₃ = ((y₂ − y₁)/(x₂ − x₁))² − x₁ − x₂, y₃ = −y₁ + ((y₂ − y₁)/(x₂ − x₁))(x₁ − x₃) (mod p); при удвоении P = Q используется наклон касательной λ = (3x₁² + a)/(2y₁) (mod p), откуда x₃ = λ² − 2x₁, y₃ = −y₁ + λ(x₁ − x₃) (mod p). Скалярное кратное kP вычисляется методом повторного удвоения и сложения по двоичной записи k за O(log k · log³ p) двоичных операций. Порядок точки P делит N₁ и находится по простым делителям N₁.",
      "Для вычисления порядка той же кривой над конечным расширением F_{p^r} (r > 1) без перебора всех пар (x, y) применяется теорема Вейля о следе Фробениуса t = p + 1 − N₁, который по теореме Хассе удовлетворяет границе |t| ≤ 2√p. Суммы степеней корней характеристического многочлена T² − tT + p = 0 задаются линейным рекуррентным соотношением s₀ = 2, s₁ = t, s_r = t·s_{r−1} − p·s_{r−2}, что даёт точную формулу N_r = p^r + 1 − s_r."
    ],
    "formulas": [
      "y^2 ≡ x^3 + ax + b (mod p),    Δ = [4a^3 + 27b^2] (mod p) ≠ 0,    N_1 ≤ 2p + 1",
      "x_3 = λ^2 − x_1 − x_2,    y_3 = −y_1 + λ(x_1 − x_3) (mod p),    λ = (y_2 − y_1)/(x_2 − x_1)  или  (3x_1^2 + a)/(2y_1)",
      "t = p + 1 − N_1,    |t| ≤ 2√(p),    s_0 = 2,    s_1 = t,    s_r = t s_{r−1) − p s_{r−2),    N_r = p^r + 1 − s_r"
    ],
    "conclusion": "Арифметика эллиптической кривой опирается на обращение вычетов из задания 5, а нахождение порядка точки переносит схему задания 12 на группу точек E_p(a, b). Рекуррентная формула через след Фробениуса позволяет точно вычислять порядок кривой над любым расширением F_{p^r}.",
    "codeBlocks": [
      {
        "name": "algebra.Curve.points",
        "code": "def points(self):\n    # Перечисление всех точек кривой над GF(p), включая бесконечно удалённую точку O\n    roots = defaultdict(list)\n    for y in range(self.p):\n        roots[y * y % self.p].append(y)\n    return [None] + [(x, y) for x in range(self.p)\n                     for y in roots[(x**3 + self.a * x + self.b) % self.p]]"
      },
      {
        "name": "algebra.Curve.addition",
        "code": "def addition(self, left, right):\n    # Сложение и удвоение точек по правилу хорд и касательных\n    if not (self.contains(left) and self.contains(right)):\n        raise ValueError(\"Точки должны принадлежать кривой.\")\n    if left is None or right is None:\n        return right if left is None else left\n    x, y = left\n    u, v = right\n    if x == u and (y + v) % self.p == 0:\n        return None\n    if left == right:\n        top, bottom = 3 * x * x + self.a, 2 * y\n    else:\n        top, bottom = v - y, u - x\n    slope = top * inverse_mod(bottom, self.p) % self.p\n    new_x = (slope * slope - x - u) % self.p\n    return new_x, (slope * (x - new_x) - y) % self.p"
      },
      {
        "name": "algebra.Curve.multiply",
        "code": "def multiply(self, n, point):\n    # Скалярное умножение точки кривой на целое n (метод удвоения и сложения)\n    if n < 0 or not self.contains(point):\n        raise ValueError(\"Требуются n ≥ 0 и точка кривой.\")\n    result = None\n    while n:\n        if n % 2:\n            result = self.addition(result, point)\n        point = self.addition(point, point)\n        n //= 2\n    return result"
      },
      {
        "name": "algebra.point_order",
        "code": "def point_order(curve, point, curve_order):\n    # Вычисление порядка точки по простым делителям порядка кривой\n    if not curve.contains(point):\n        raise ValueError(\"Точка не принадлежит кривой.\")\n    order = curve_order\n    for prime in set(trial_factors(order)):\n        while order % prime == 0 and curve.multiply(order // prime, point) is None:\n            order //= prime\n    return order"
      },
      {
        "name": "algebra.extension_order",
        "code": "def extension_order(p, curve_order, degree):\n    # Порядок эллиптической кривой над расширением GF(p^r) через след Фробениуса\n    if p < 5 or not is_prime(p):\n        raise ValueError(\"Характеристика p должна быть простым числом больше 3.\")\n    if degree < 1:\n        raise ValueError(\"Степень расширения должна быть положительной.\")\n    trace = p + 1 - curve_order\n    if trace * trace > 4 * p:\n        raise ValueError(\"Порядок кривой нарушает границу Хассе.\")\n    previous, current = 2, trace\n    for _ in range(2, degree + 1):\n        previous, current = current, trace * current - p * previous\n    return p**degree + 1 - current"
      }
    ]
  },
  {
    "id": 17,
    "title": "Построение псевдослучайной последовательности максимального периода",
    "theory": [
      "В качестве алгоритма генерации псевдослучайной последовательности выбран линейный конгруэнтный генератор (ЛКГ) вида X_{i+1} = (a·X_i + c) mod m. Поскольку множество состояний состоит из m вычетов по модулю m, длина периода λ не превышает m. Первое повторение уже встретившегося состояния фиксирует длину предпериода и длину цикла.",
      "Согласно теореме Халла–Добелла, линейный конгруэнтный генератор достигает максимально возможного периода λ = m при любом начальном значении X₀ тогда и только тогда, когда выполнены три условия: (1) приращение c взаимно просто с модулем m, то есть (c, m) = 1; (2) разность a − 1 делится на каждый простой делитель модуля m; (3) если m кратно 4, то a − 1 также кратно 4. Программа автоматически проверяет эти критерии и обосновывает выбор параметров."
    ],
    "formulas": [
      "X_{i+1) = (a X_i + c) mod m,    λ ≤ m"
    ],
    "conclusion": "Проверка критериев максимального периода опирается на НОД (задание 1) и разложение модуля на простые множители (задание 3), а обнаружение цикла повторяет приём из задания 10. Контрастный пример показывает критичность строгого соблюдения условий теоремы Халла–Добелла.",
    "codeBlocks": [
      {
        "name": "schemes.full_lcg_period",
        "code": "def full_lcg_period(a, c, m):\n    # Проверка трёх условий теоремы Халла–Добелла для достижения полного периода m\n    if m < 2:\n        raise ValueError(\"Модуль должен быть не меньше 2.\")\n    return (\n        extended_gcd(c, m)[0] == 1,\n        all((a - 1) % q == 0 for q in set(trial_factors(m))),\n        m % 4 != 0 or (a - 1) % 4 == 0,\n    )"
      },
      {
        "name": "schemes.lcg_cycle",
        "code": "def lcg_cycle(a, c, m, seed):\n    # Генерация последовательности ЛКГ до первого повтора; возвращает состояния, предпериод и период\n    if m < 2:\n        raise ValueError(\"Модуль должен быть не меньше 2.\")\n    indices, sequence = {}, []\n    state = seed % m\n    while state not in indices:\n        indices[state] = len(sequence)\n        sequence.append(state)\n        state = (a * state + c) % m\n    start = indices[state]\n    return sequence, start, len(sequence) - start"
      }
    ]
  }
];
