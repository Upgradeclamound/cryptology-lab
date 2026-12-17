"""Алгоритмы элементарной теории чисел (задания 1–11)."""

from math import isqrt


def extended_gcd(a, b):
    # Расширенный алгоритм Евклида: возвращает НОД и коэффициенты Безу x, y
    previous, current = abs(a), abs(b)
    x, next_x, y, next_y = 1, 0, 0, 1
    while current:
        quotient, remainder = divmod(previous, current)
        previous, current = current, remainder
        x, next_x = next_x, x - quotient * next_x
        y, next_y = next_y, y - quotient * next_y
    return previous, -x if a < 0 else x, -y if b < 0 else y


def eratosthenes(limit):
    # Поиск простых чисел до limit решетом Эратосфена
    if limit < 2:
        return []
    marked = [True] * (limit + 1)
    for prime in range(2, isqrt(limit) + 1):
        if marked[prime]:
            for multiple in range(prime * prime, limit + 1, prime):
                marked[multiple] = False
    return [n for n in range(2, limit + 1) if marked[n]]


def atkin(limit):
    # Поиск простых чисел до limit решетом Аткина
    if limit < 2:
        return []
    marked = [False] * (limit + 1)
    for x in range(1, isqrt(limit) + 1):
        for y in range(1, isqrt(limit) + 1):
            for n, residues in (
                (4 * x * x + y * y, (1, 5)),
                (3 * x * x + y * y, (7,)),
                (3 * x * x - y * y if x > y else 0, (11,)),
            ):
                if n <= limit and n % 12 in residues:
                    marked[n] = not marked[n]
    for n in range(5, isqrt(limit) + 1):
        if marked[n]:
            for multiple in range(n * n, limit + 1, n * n):
                marked[multiple] = False
    return [n for n in (2, 3) if n <= limit] + [
        n for n in range(5, limit + 1) if marked[n]
    ]


def is_prime(n):
    # Проверка простоты числа перебором нечётных делителей до корня из n
    if n < 2 or n % 2 == 0:
        return n == 2
    return all(n % d for d in range(3, isqrt(n) + 1, 2))


def trial_factors(n):
    # Разложение на простые множители методом пробных делений
    if n < 1:
        raise ValueError("Для факторизации требуется n ≥ 1.")
    factors, divisor = [], 2
    while divisor * divisor <= n:
        while n % divisor == 0:
            factors.append(divisor)
            n //= divisor
        divisor += 1 if divisor == 2 else 2
    if n > 1:
        factors.append(n)
    return factors


def fermat_divisor(n, steps=2048):
    # Поиск нетривиального делителя через разность квадратов (метод Ферма)
    if n < 2:
        return None
    if n % 2 == 0:
        return 2
    start = isqrt(n - 1) + 1
    for u in range(start, start + steps):
        difference = u * u - n
        v = isqrt(difference)
        if v * v == difference and u - v > 1:
            return u - v
    return None


def pollard_divisor(n, steps=2048):
    # Поиск нетривиального делителя ро-методом Полларда
    if n < 2:
        return None
    if n % 2 == 0:
        return 2
    for constant in range(1, 13):
        slow = fast = 2
        for _ in range(steps):
            slow = (slow * slow + constant) % n
            fast = (fast * fast + constant) % n
            fast = (fast * fast + constant) % n
            divisor, _, _ = extended_gcd(slow - fast, n)
            if 1 < divisor < n:
                return divisor
            if divisor == n:
                break
    return None


def factorize(n, method="trial"):
    # Полное каноническое разложение числа выбранным методом
    if n < 1:
        raise ValueError("Для факторизации требуется n ≥ 1.")
    splitters = {"fermat": fermat_divisor, "pollard": pollard_divisor}
    if method == "trial":
        return trial_factors(n)
    if method not in splitters:
        raise ValueError("Методы: trial, fermat, pollard.")
    factors, remaining = [], [n] if n > 1 else []
    while remaining:
        value = remaining.pop()
        if is_prime(value):
            factors.append(value)
            continue
        divisor = splitters[method](value)
        if divisor is None:
            factors.extend(trial_factors(value))
        else:
            remaining.extend((divisor, value // divisor))
    return sorted(factors)


def totient(m):
    # Вычисление функции Эйлера φ(m) по простым делителям модуля
    result = m
    for prime in set(trial_factors(m)):
        result -= result // prime
    return result


def inverse_mod(a, m):
    # Поиск обратного элемента a^(-1) mod m через коэффициенты Безу
    if m < 2:
        raise ValueError("Модуль должен быть не меньше 2.")
    divisor, coefficient, _ = extended_gcd(a, m)
    return coefficient % m if divisor == 1 else None


def linear_congruence(a, b, m):
    # Решение линейного сравнения ax ≡ b (mod m)
    if m < 2:
        raise ValueError("Модуль должен быть не меньше 2.")
    divisor, coefficient, _ = extended_gcd(a, m)
    if b % divisor:
        return []
    step = m // divisor
    first = (b // divisor) * coefficient % step
    return [first + i * step for i in range(divisor)]


def chinese_remainders(congruences):
    # Решение системы сравнений по обобщённому китайскому алгоритму
    residue, modulus = 0, 1
    for target, next_modulus in congruences:
        if next_modulus < 2:
            raise ValueError("Модули должны быть не меньше 2.")
        common, coefficient, _ = extended_gcd(modulus, next_modulus)
        difference = target - residue
        if difference % common:
            return None
        step = next_modulus // common
        offset = (difference // common) * coefficient % step
        residue += modulus * offset
        modulus *= step
    return residue, modulus


def power_mod(base, exponent, modulus):
    # Быстрое двоичное возведение в степень по модулю
    if modulus < 2 or exponent < 0:
        raise ValueError("Требуются m ≥ 2 и k ≥ 0.")
    result, base = 1, base % modulus
    while exponent:
        if exponent % 2:
            result = result * base % modulus
        base = base * base % modulus
        exponent //= 2
    return result


def primitive_root(m):
    # Поиск наименьшего первообразного корня с проверкой критерия Гаусса
    if m < 2:
        raise ValueError("Модуль должен быть не меньше 2.")
    if m not in (2, 4):
        odd = m // 2 if m % 2 == 0 else m
        if odd % 2 == 0 or len(set(trial_factors(odd))) != 1:
            return None
    order = totient(m)
    divisors = set(trial_factors(order))
    for candidate in range(1, m):
        if extended_gcd(candidate, m)[0] != 1:
            continue
        if all(power_mod(candidate, order // q, m) != 1 for q in divisors):
            return candidate
    return None


def reduced_residues(m):
    # Построение приведённой системы вычетов (степенями первообразного корня при его наличии)
    root = primitive_root(m)
    if root is None:
        return None, [a for a in range(1, m) if extended_gcd(a, m)[0] == 1]
    return root, [power_mod(root, k, m) for k in range(totient(m))]


def power_congruence(exponent, target, m):
    # Решение степенного сравнения x^k ≡ b (mod m) перебором вычетов
    if m < 2 or exponent < 1:
        raise ValueError("Требуются m ≥ 2 и k ≥ 1.")
    return [x for x in range(m) if power_mod(x, exponent, m) == target % m]


def exponential_congruence(base, target, m):
    # Решение показательного сравнения a^k ≡ b (mod m) с выделением цикла
    if m < 2:
        raise ValueError("Модуль должен быть не меньше 2.")
    indices, value = {}, 1
    while value not in indices:
        indices[value] = len(indices)
        value = value * base % m
    first = indices.get(target % m)
    if first is None:
        return None
    cycle_start = indices[value]
    return first, len(indices) - cycle_start if first >= cycle_start else None


def legendre(a, p):
    # Вычисление символа Лежандра по критерию Эйлера
    if p < 3 or not is_prime(p):
        raise ValueError("Знаменатель должен быть нечётным простым.")
    value = power_mod(a, (p - 1) // 2, p)
    return -1 if value == p - 1 else value


def jacobi(a, n):
    # Вычисление символа Якоби без разложения n на множители
    if n < 1 or n % 2 == 0:
        raise ValueError("Знаменатель должен быть положительным нечётным.")
    a %= n
    sign = 1
    while a:
        while a % 2 == 0:
            a //= 2
            if n % 8 in (3, 5):
                sign = -sign
        if a % 4 == n % 4 == 3:
            sign = -sign
        a, n = n % a, a
    return sign if n == 1 else 0
