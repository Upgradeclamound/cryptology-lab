"""Конечные группы вычетов, кольца многочленов, конечные поля и эллиптические кривые (задания 12–16)."""

from collections import defaultdict
from dataclasses import dataclass
from itertools import product, zip_longest

from .integers import extended_gcd, inverse_mod, is_prime, power_mod, trial_factors


def residue_group(m, multiplication):
    # Формирование множества элементов, нейтрального элемента и операции для Zm+ или Zm*
    if m < 2:
        raise ValueError("Модуль должен быть не меньше 2.")
    if multiplication:
        members = [a for a in range(1, m) if extended_gcd(a, m)[0] == 1]
        return members, 1, lambda a, b: a * b % m
    return list(range(m)), 0, lambda a, b: (a + b) % m


def element_orders(m, multiplication):
    # Вычисление порядков всех элементов группы Zm+ или Zm*
    members, _, _ = residue_group(m, multiplication)
    if not multiplication:
        return {a: m // extended_gcd(a, m)[0] for a in members}
    group_order = len(members)
    divisors = set(trial_factors(group_order))
    orders = {}
    for a in members:
        order = group_order
        for prime in divisors:
            while order % prime == 0 and power_mod(a, order // prime, m) == 1:
                order //= prime
        orders[a] = order
    return orders


def cyclic_subgroup(generator, identity, combine):
    # Построение циклической подгруппы по заданному образующему элементу
    members, current = {identity}, generator
    while current != identity:
        members.add(current)
        current = combine(current, generator)
    return members


def all_subgroups(members, identity, combine):
    # Перечисление всех подгрупп конечной абелевой группы
    cycles = {a: cyclic_subgroup(a, identity, combine) for a in members}
    trivial = frozenset({identity})
    known, pending = {trivial}, [trivial]
    while pending:
        subgroup = pending.pop()
        for a in members:
            if a in subgroup:
                continue
            larger = frozenset(combine(h, v) for h in subgroup for v in cycles[a])
            if larger not in known:
                known.add(larger)
                pending.append(larger)
    return sorted((tuple(sorted(h)) for h in known), key=lambda h: (len(h), h))


def cosets(subgroup, members, combine):
    # Разбиение группы на смежные классы по подгруппе
    remaining, partition = set(members), []
    while remaining:
        representative = min(remaining)
        part = {combine(representative, h) for h in subgroup}
        partition.append(tuple(sorted(part)))
        remaining.difference_update(part)
    return partition


def group_decomposition(m, multiplication):
    # Все подгруппы и соответствующие им смежные классы для Zm+ или Zm*
    members, identity, combine = residue_group(m, multiplication)
    return [
        (h, cosets(h, members, combine))
        for h in all_subgroups(members, identity, combine)
    ]


def polynomial(coefficients, p):
    # Приведение коэффициентов многочлена по модулю p с удалением старших нулей
    result = [value % p for value in coefficients] or [0]
    while len(result) > 1 and result[-1] == 0:
        result.pop()
    return tuple(result)


def poly_add(a, b, p):
    # Сложение многочленов над GF(p)
    return polynomial((x + y for x, y in zip_longest(a, b, fillvalue=0)), p)


def poly_scale(a, scalar, p):
    # Умножение многочлена на скаляр в GF(p)
    return polynomial((scalar * x for x in a), p)


def poly_subtract(a, b, p):
    # Вычитание многочленов над GF(p)
    return poly_add(a, poly_scale(b, -1, p), p)


def poly_multiply(a, b, p):
    # Умножение многочленов над GF(p)
    coefficients = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(b):
            coefficients[i + j] += x * y
    return polynomial(coefficients, p)


def poly_divmod(a, b, p):
    # Деление многочленов с остатком в кольце GF(p)[X]
    if b == (0,):
        raise ValueError("Деление на нулевой многочлен.")
    quotient = [0] * max(1, len(a) - len(b) + 1)
    inverse = inverse_mod(b[-1], p)
    while a != (0,) and len(a) >= len(b):
        shift = len(a) - len(b)
        coefficient = a[-1] * inverse % p
        quotient[shift] = coefficient
        term = (0,) * shift + poly_scale(b, coefficient, p)
        a = poly_subtract(a, term, p)
    return polynomial(quotient, p), a


def poly_extended_gcd(a, b, p):
    # Расширенный алгоритм Евклида для многочленов с приведением НОД к унитарному виду
    if p not in (2, 3, 5, 7):
        raise ValueError("Допустимые характеристики: 2, 3, 5, 7.")
    a, b = polynomial(a, p), polynomial(b, p)
    u, next_u, v, next_v = (1,), (0,), (0,), (1,)
    while b != (0,):
        q, remainder = poly_divmod(a, b, p)
        a, b = b, remainder
        u, next_u = next_u, poly_subtract(u, poly_multiply(q, next_u, p), p)
        v, next_v = next_v, poly_subtract(v, poly_multiply(q, next_v, p), p)
    if a == (0,):
        return (0,), (0,), (0,)
    scale = inverse_mod(a[-1], p)
    return tuple(poly_scale(poly, scale, p) for poly in (a, u, v))


def is_irreducible(g, p):
    # Проверка неприводимости многочлена g(x) над полем GF(p)
    degree = len(g) - 1
    if degree < 1:
        return False
    for d in range(1, degree // 2 + 1):
        for coefficients in product(range(p), repeat=d):
            if poly_divmod(g, coefficients + (1,), p)[1] == (0,):
                return False
    return True


@dataclass(frozen=True)
class PolynomialField:
    # Конечное поле GF(p)[X]/(g(X))
    p: int
    g: tuple

    def __post_init__(self):
        # Проверка характеристики поля и неприводимости модуля g(x)
        if self.p not in (2, 3, 5, 7):
            raise ValueError("Допустимые характеристики: 2, 3, 5, 7.")
        g = polynomial(self.g, self.p)
        if not is_irreducible(g, self.p):
            raise ValueError("Требуется неприводимый многочлен.")
        object.__setattr__(self, "g", g)

    def elements(self):
        # Все элементы поля (остатки степени меньше deg(g))
        return [polynomial(a[::-1], self.p)
                for a in product(range(self.p), repeat=len(self.g) - 1)]

    def reduce(self, a):
        # Приведение многочлена по модулю g(x)
        return poly_divmod(polynomial(a, self.p), self.g, self.p)[1]

    def addition(self, a, b):
        # Сложение элементов поля
        return self.reduce(poly_add(a, b, self.p))

    def multiplication(self, a, b):
        # Умножение элементов поля с редукцией по g(x)
        return self.reduce(poly_multiply(a, b, self.p))

    def inverse(self, a):
        # Мультипликативный обратный элемент в поле многочленов
        d, u, _ = poly_extended_gcd(a, self.g, self.p)
        if d != (1,):
            raise ValueError("Нуль не имеет обратного элемента.")
        return self.reduce(u)

    def power(self, a, exponent):
        # Двоичное возведение элемента поля в степень
        if exponent < 0:
            raise ValueError("Показатель должен быть неотрицательным.")
        result = (1,)
        while exponent:
            if exponent % 2:
                result = self.multiplication(result, a)
            a = self.multiplication(a, a)
            exponent //= 2
        return result


def cayley_tables(field):
    # Таблицы Кэли для аддитивной (F+) и мультипликативной (F*) групп поля
    elements = field.elements()
    units = [a for a in elements if a != (0,)]
    addition = [[field.addition(a, b) for b in elements] for a in elements]
    multiplication = [[field.multiplication(a, b) for b in units] for a in units]
    return (elements, addition), (units, multiplication)


@dataclass(frozen=True)
class Curve:
    # Эллиптическая кривая y^2 = x^3 + ax + b над простым полем GF(p), p > 3
    p: int
    a: int
    b: int

    def __post_init__(self):
        # Проверка простоты p > 3 и условия невырожденности 4a^3 + 27b^2 != 0 (mod p)
        if self.p < 5 or not is_prime(self.p):
            raise ValueError("Характеристика p должна быть простым числом больше 3.")
        if (4 * self.a**3 + 27 * self.b**2) % self.p == 0:
            raise ValueError("Кривая вырожденная.")

    def contains(self, point):
        # Проверка принадлежности точки эллиптической кривой
        if point is None:
            return True
        x, y = point
        return (0 <= x < self.p and 0 <= y < self.p
                and (y * y - x**3 - self.a * x - self.b) % self.p == 0)

    def points(self):
        # Перечисление всех точек кривой над GF(p), включая бесконечно удалённую точку O
        roots = defaultdict(list)
        for y in range(self.p):
            roots[y * y % self.p].append(y)
        return [None] + [(x, y) for x in range(self.p)
                         for y in roots[(x**3 + self.a * x + self.b) % self.p]]

    def addition(self, left, right):
        # Сложение и удвоение точек по правилу хорд и касательных
        if not (self.contains(left) and self.contains(right)):
            raise ValueError("Точки должны принадлежать кривой.")
        if left is None or right is None:
            return right if left is None else left
        x, y = left
        u, v = right
        if x == u and (y + v) % self.p == 0:
            return None
        if left == right:
            top, bottom = 3 * x * x + self.a, 2 * y
        else:
            top, bottom = v - y, u - x
        slope = top * inverse_mod(bottom, self.p) % self.p
        new_x = (slope * slope - x - u) % self.p
        return new_x, (slope * (x - new_x) - y) % self.p

    def multiply(self, n, point):
        # Скалярное умножение точки кривой на целое n (метод удвоения и сложения)
        if n < 0 or not self.contains(point):
            raise ValueError("Требуются n ≥ 0 и точка кривой.")
        result = None
        while n:
            if n % 2:
                result = self.addition(result, point)
            point = self.addition(point, point)
            n //= 2
        return result


def point_order(curve, point, curve_order):
    # Вычисление порядка точки по простым делителям порядка кривой
    if not curve.contains(point):
        raise ValueError("Точка не принадлежит кривой.")
    order = curve_order
    for prime in set(trial_factors(order)):
        while order % prime == 0 and curve.multiply(order // prime, point) is None:
            order //= prime
    return order


def extension_order(p, curve_order, degree):
    # Порядок эллиптической кривой над расширением GF(p^r) через след Фробениуса
    if p < 5 or not is_prime(p):
        raise ValueError("Характеристика p должна быть простым числом больше 3.")
    if degree < 1:
        raise ValueError("Степень расширения должна быть положительной.")
    trace = p + 1 - curve_order
    if trace * trace > 4 * p:
        raise ValueError("Порядок кривой нарушает границу Хассе.")
    previous, current = 2, trace
    for _ in range(2, degree + 1):
        previous, current = current, trace * current - p * previous
    return p**degree + 1 - current
