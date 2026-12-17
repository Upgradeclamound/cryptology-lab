"""Линейный конгруэнтный генератор и учебные схемы шифрования."""

from .algebra import PolynomialField, point_order
from .integers import extended_gcd, inverse_mod, is_prime, power_mod, trial_factors


def full_lcg_period(a, c, m):
    # Проверка трёх условий теоремы Халла–Добелла для достижения полного периода m
    if m < 2:
        raise ValueError("Модуль должен быть не меньше 2.")
    return (
        extended_gcd(c, m)[0] == 1,
        all((a - 1) % q == 0 for q in set(trial_factors(m))),
        m % 4 != 0 or (a - 1) % 4 == 0,
    )


def lcg_cycle(a, c, m, seed):
    # Генерация последовательности ЛКГ до первого повтора; возвращает состояния, предпериод и период
    if m < 2:
        raise ValueError("Модуль должен быть не меньше 2.")
    indices, sequence = {}, []
    state = seed % m
    while state not in indices:
        indices[state] = len(sequence)
        sequence.append(state)
        state = (a * state + c) % m
    start = indices[state]
    return sequence, start, len(sequence) - start


def rsa_keys(p, q, e):
    # Вычисление параметров n, φ(n) и закрытой экспоненты d для RSA
    if p == q or not (is_prime(p) and is_prime(q)):
        raise ValueError("Требуются два различных простых числа.")
    n, phi = p * q, (p - 1) * (q - 1)
    if not 1 < e < phi or (d := inverse_mod(e, phi)) is None:
        raise ValueError("Требуется 1 < e < φ(n) и НОД(e, φ(n)) = 1.")
    return n, phi, d


def rsa_roundtrip(p, q, e, message):
    # Шифрование и расшифрование сообщения в схеме RSA
    n, phi, d = rsa_keys(p, q, e)
    if not 0 <= message < n:
        raise ValueError("Сообщение должно быть вычетом по модулю n.")
    cipher = power_mod(message, e, n)
    return n, phi, d, cipher, power_mod(cipher, d, n)


def rsa_parameter_audit(p, q, d):
    # Проверка уязвимых параметров RSA (малая разность p и q, короткий d)
    modulus_bits = (p * q).bit_length()
    factor_bits = max(p.bit_length(), q.bit_length())
    return {
        "модуль короче 2048 бит": modulus_bits < 2048,
        "малая разность p и q": abs(p - q).bit_length() < factor_bits // 2,
        "подозрительно короткий d": d.bit_length() < modulus_bits // 2,
    }


def elgamal(p, generator, secret, nonce, message):
    # Шифрование и расшифрование Эль-Гамаля в мультипликативной группе Zp*
    if p < 3 or not is_prime(p) or not 1 <= generator < p:
        raise ValueError("Требуются нечётное простое p и ненулевой вычет g.")
    order = p - 1
    if any(power_mod(generator, order // q, p) == 1
           for q in set(trial_factors(order))):
        raise ValueError("g должен порождать мультипликативную группу.")
    if not (1 <= secret < order and 1 <= nonce < order and 1 <= message < p):
        raise ValueError("Требуются 1 ≤ d, k < p−1 и 1 ≤ M < p.")
    public = power_mod(generator, secret, p)
    first = power_mod(generator, nonce, p)
    second = message * power_mod(public, nonce, p) % p
    shared = power_mod(first, secret, p)
    return public, (first, second), second * inverse_mod(shared, p) % p


def curve_elgamal(curve, generator, secret, nonce, message):
    # Шифрование и расшифрование Эль-Гамаля на эллиптической кривой
    if generator is None or not curve.contains(message):
        raise ValueError("Требуются точки кривой и G ≠ O.")
    order = point_order(curve, generator, len(curve.points()))
    if not (1 <= secret < order and 1 <= nonce < order):
        raise ValueError("Требуется 1 ≤ d, k < ord(G).")
    public = curve.multiply(secret, generator)
    first = curve.multiply(nonce, generator)
    second = curve.addition(message, curve.multiply(nonce, public))
    shared = curve.multiply(secret, first)
    negative = None if shared is None else (shared[0], -shared[1] % curve.p)
    return public, (first, second), curve.addition(second, negative)


def polynomial_elgamal(p, g, generator, secret, nonce, message):
    # Шифрование и расшифрование Эль-Гамаля в конечном поле многочленов GF(p)[X]/(g(X))
    field = PolynomialField(p, tuple(g))
    generator, message = field.reduce(generator), field.reduce(message)
    order = p ** (len(field.g) - 1) - 1
    if (0,) in (generator, message):
        raise ValueError("Генератор и сообщение должны быть ненулевыми.")
    if not (1 <= secret < order and 1 <= nonce < order):
        raise ValueError("Требуется 1 ≤ d, k < |F*|.")
    if any(field.power(generator, order // q) == (1,)
           for q in set(trial_factors(order))):
        raise ValueError("Элемент должен порождать группу F*.")
    public = field.power(generator, secret)
    first = field.power(generator, nonce)
    second = field.multiplication(message, field.power(public, nonce))
    shared = field.power(first, secret)
    decoded = field.multiplication(second, field.inverse(shared))
    return public, (first, second), decoded
