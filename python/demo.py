"""Запуск примеров по номеру задания из консоли: python3 -m python.demo 1."""

import argparse
import json
from collections import Counter
from math import prod

from . import algebra as al
from . import integers as nt
from . import schemes as sc


def example_inputs():
    return {
        1: [{"a": 252, "b": 198}, {"a": -30, "b": 18}],
        2: [{"n": 30}, {"n": 11}],
        3: [{"n": 360}, {"n": 91}],
        4: [{"m": 36}, {"m": 13}],
        5: [{"a": 7, "m": 26}, {"a": 6, "m": 15}],
        6: [{"a": 4, "b": 3, "m": 7}, {"a": 6, "b": 8, "m": 14},
            {"a": 6, "b": 5, "m": 14}],
        7: [{"pairs": [[2, 3], [3, 5], [2, 7]]},
            {"pairs": [[2, 6], [5, 9]]}, {"pairs": [[1, 4], [2, 6]]}],
        8: [{"a": 3, "k": 13, "m": 17}, {"a": 6, "k": 5, "m": 14}],
        9: [{"m": 9}, {"m": 8}],
        10: [{"kind": "power", "k": 2, "b": 1, "m": 8},
             {"kind": "exponential", "a": 2, "b": 4, "m": 7},
             {"kind": "exponential", "a": 2, "b": 2, "m": 8}],
        11: [{"a": 2, "p": 11, "n": 15}, {"a": 6, "p": 7, "n": 9}],
        12: [{"m": 8}, {"m": 5}],
        13: [{"m": 6, "operation": "+"}, {"m": 8, "operation": "*"}],
        14: [{"p": 2, "f": [1, 0, 0, 1], "g": [1, 0, 1]},
             {"p": 3, "f": [1, 0, 1], "g": [1, 1]}],
        15: [{"p": 2, "g": [1, 1, 1]}, {"p": 3, "g": [1, 0, 1]}],
        16: [{"p": 5, "a": 1, "b": 1, "P": [0, 1], "r": 2},
             {"p": 7, "a": 0, "b": 3, "P": [1, 2], "r": 3}],
        17: [{"a": 5, "c": 1, "m": 16, "seed": 0},
             {"a": 2, "c": 1, "m": 8, "seed": 0}],
        18: [{"p": 61, "q": 53, "e": 17, "M": 65},
             {"p": 101, "q": 103, "e": 7, "M": 27}],
        19: [{"p": 23, "g": 5, "d": 6, "k": 7, "M": 10},
             {"p": 11, "g": 2, "d": 3, "k": 4, "M": 7}],
        20: [{"p": 5, "a": 1, "b": 1, "G": [0, 1], "d": 2, "k": 4, "M": [2, 1]},
             {"p": 7, "a": 0, "b": 3, "G": [1, 2], "d": 2, "k": 3, "M": [2, 2]}],
        21: [{"p": 2, "g": [1, 1, 1], "h": [0, 1], "d": 1, "k": 2, "M": [1, 1]},
             {"p": 3, "g": [1, 0, 1], "h": [1, 1], "d": 3, "k": 5, "M": [0, 1]}],
    }


def poly_text(coefficients):
    terms = []
    for power, value in enumerate(coefficients):
        if not value:
            continue
        if power == 0:
            terms.append(str(value))
        else:
            variable = "x" if power == 1 else f"x^{power}"
            terms.append(variable if value == 1 else f"{value}{variable}")
    return " + ".join(reversed(terms)) or "0"


def set_text(elements):
    return "{" + ", ".join(map(str, elements)) + "}"


def point_text(point):
    return "O" if point is None else f"({point[0]}, {point[1]})"


def demo01(a, b):
    divisor, x, y = nt.extended_gcd(a, b)
    print(f"НОД = {divisor}, x = {x}, y = {y}")
    print(f"Проверка: ({a})·({x}) + ({b})·({y}) = {a*x+b*y}")


def demo02(n):
    print("Эратосфен:", nt.eratosthenes(n))
    print("Аткин:    ", nt.atkin(n))


def demo03(n):
    for title, method in (("Пробные деления", "trial"), ("Ферма", "fermat"), ("Поллард", "pollard")):
        factors = nt.factorize(n, method)
        powers = [str(p) if e == 1 else f"{p}^{e}" for p, e in Counter(factors).items()]
        print(f"{title}: {' · '.join(powers) or '1'}; произведение = {prod(factors)}")


def demo04(m):
    print(f"φ({m}) = {nt.totient(m)}")


def demo05(a, m):
    inverse = nt.inverse_mod(a, m)
    if inverse is None:
        print(f"Обратного нет. НОД({a}, {m}) = {nt.extended_gcd(a, m)[0]}.")
    else:
        print(f"Обратный = {inverse}; ({a} · {inverse}) mod {m} = {a*inverse % m}")


def demo06(a, b, m):
    roots = nt.linear_congruence(a, b, m)
    print(f"Решения x: {set_text(roots)}" if roots else "Решений нет.")
    if roots:
        print(f"Проверка ax mod {m}: {[a*x % m for x in roots]}")


def demo07(pairs):
    result = nt.chinese_remainders(pairs)
    if result is None:
        print("Система несовместна.")
        return
    value, modulus = result
    print(f"x ≡ {value} (mod {modulus})")
    print("Проверка остатков:", [value % m for _, m in pairs])


def demo08(a, k, m):
    print(f"{a}^{k} mod {m} = {nt.power_mod(a, k, m)}")


def demo09(m):
    root, residues = nt.reduced_residues(m)
    print(f"Первообразный корень: {root}" if root is not None else "Первообразного корня нет.")
    print("Приведённая система вычетов:", residues)


def demo10(kind, b, m, k=None, a=None):
    if kind == "power":
        answer = nt.power_congruence(k, b, m)
        print("Решения x:", set_text(answer) if answer else "нет")
    elif kind == "exponential":
        answer = nt.exponential_congruence(a, b, m)
        if answer is None:
            print("Решений нет.")
        else:
            first, period = answer
            print(f"k = {first} + {period}t, t = 0, 1, …" if period else f"k = {first}")
    else:
        raise ValueError("Выберите power или exponential.")


def demo11(a, p, n):
    print(f"Лежандр ({a}/{p}) = {nt.legendre(a, p)}")
    print(f"Якоби   ({a}/{n}) = {nt.jacobi(a, n)}")


def demo12(m):
    for operation, multiplication in (("+", False), ("*", True)):
        orders = al.element_orders(m, multiplication)
        print(f"Z({m}){operation}: " + ", ".join(f"{a} → {d}" for a, d in orders.items()))


def demo13(m, operation):
    if operation not in ("+", "*"):
        raise ValueError("Операция должна быть + или *.")
    for h, classes in al.group_decomposition(m, operation == "*"):
        print(f"H = {set_text(h):<19} классы: " + " | ".join(map(set_text, classes)))


def demo14(p, f, g):
    divisor, u, v = al.poly_extended_gcd(f, g, p)
    first = al.poly_multiply(u, al.polynomial(f, p), p)
    second = al.poly_multiply(v, al.polynomial(g, p), p)
    print(f"f = {poly_text(f)}; g = {poly_text(g)}")
    print(f"НОД = {poly_text(divisor)}; u = {poly_text(u)}; v = {poly_text(v)}")
    print("Проверка u·f + v·g =", poly_text(al.poly_add(first, second, p)))


def demo15(p, g):
    field = al.PolynomialField(p, tuple(g))
    if p ** (len(field.g) - 1) > 64:
        raise ValueError("Для компактного вывода таблиц требуется не более 64 элементов.")
    addition, multiplication = al.cayley_tables(field)
    codes = {element: i for i, element in enumerate(addition[0])}
    print(f"GF({len(codes)}), g = {poly_text(field.g)}")
    legend = [f"{i}: {poly_text(a)}" for a, i in codes.items()]
    for start in range(0, len(legend), 5):
        print(" | ".join(legend[start:start + 5]))
    for symbol, (elements, table) in (("+", addition), ("*", multiplication)):
        print(f"{symbol:>2} | " + " ".join(f"{codes[a]:>2}" for a in elements))
        for element, row in zip(elements, table):
            print(f"{codes[element]:>2} | " + " ".join(f"{codes[a]:>2}" for a in row))


def demo16(p, a, b, P, r):
    curve = al.Curve(p, a, b)
    points = curve.points()
    for start in range(0, len(points), 8):
        label = "Точки: " if start == 0 else "       "
        print(label + ", ".join(map(point_text, points[start:start + 8])))
    order = al.point_order(curve, tuple(P), len(points))
    print(f"#E(F_{p}) = {len(points)}, ord(P) = {order}")
    print(f"#E(F_{p}^{r}) = {al.extension_order(p, len(points), r)}")


def demo17(a, c, m, seed):
    sequence, start, period = sc.lcg_cycle(a, c, m, seed)
    flags = sc.full_lcg_period(a, c, m)
    print("Условия Халла–Добелла:", ", ".join("да" if x else "нет" for x in flags))
    print("Состояния до повтора:", sequence)
    print(f"Предпериод = {start}, период = {period}, повторяется {sequence[start]}")


def demo18(p, q, e, M):
    n, phi, d, cipher, decoded = sc.rsa_roundtrip(p, q, e, M)
    print(f"n = {n}, φ(n) = {phi}, d = {d}")
    print(f"C = {cipher}, M после расшифрования = {decoded}")
    for label, flagged in sc.rsa_parameter_audit(p, q, d).items():
        print(f"{label}: {'да' if flagged else 'нет'}")


def demo19(p, g, d, k, M):
    public, cipher, decoded = sc.elgamal(p, g, d, k, M)
    print(f"Открытый y = {public}, шифртекст C = {cipher}")
    print(f"M после расшифрования = {decoded}")


def demo20(p, a, b, G, d, k, M):
    public, (first, second), decoded = sc.curve_elgamal(
        al.Curve(p, a, b), tuple(G), d, k, tuple(M),
    )
    print(f"Открытая точка Q = {point_text(public)}")
    print(f"C1 = {point_text(first)}, C2 = {point_text(second)}")
    print(f"M после расшифрования = {point_text(decoded)}")


def demo21(p, g, h, d, k, M):
    public, (first, second), decoded = sc.polynomial_elgamal(p, g, h, d, k, M)
    print(f"Открытый y = {poly_text(public)}")
    print(f"C1 = {poly_text(first)}, C2 = {poly_text(second)}")
    print(f"M после расшифрования = {poly_text(decoded)}")


DEMOS = (
    demo01, demo02, demo03, demo04, demo05, demo06, demo07, demo08, demo09, demo10,
    demo11, demo12, demo13, demo14, demo15, demo16, demo17, demo18, demo19, demo20, demo21,
)


def main():
    parser = argparse.ArgumentParser(description="Консольные примеры лабораторной работы.")
    parser.add_argument("task", type=int, choices=range(1, len(DEMOS) + 1))
    selection = parser.add_mutually_exclusive_group()
    selection.add_argument("--example", type=int)
    selection.add_argument("--input", type=json.loads, help="Входные значения в виде JSON-объекта.")
    args = parser.parse_args()
    cases = example_inputs()[args.task]
    if args.example is not None:
        if not 1 <= args.example <= len(cases):
            parser.error(f"Номер примера должен быть от 1 до {len(cases)}.")
        cases = [cases[args.example - 1]]
    elif args.input is not None:
        if not isinstance(args.input, dict):
            parser.error("Ожидается JSON-объект.")
        cases = [args.input]
    for index, inputs in enumerate(cases, 1):
        if index > 1:
            print()
        parameters = ", ".join(f"{key}={value}" for key, value in inputs.items())
        print(f"Ввод: {parameters}")
        print("Вывод:")
        try:
            DEMOS[args.task - 1](**inputs)
        except (ValueError, TypeError) as exc:
            parser.exit(2, f"Ошибка: {exc}\n")


if __name__ == "__main__":
    main()
