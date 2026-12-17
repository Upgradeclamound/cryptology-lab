"""Модульные тесты алгоритмов теории чисел, алгебры и ГПСЧ: python3 -m python.checks."""

from itertools import combinations, product
from math import gcd, lcm, prod
import unittest

from . import algebra as al
from . import integers as nt
from . import schemes as sc


class IntegerAlgorithms(unittest.TestCase):
    def test_bezout_with_signed_inputs_and_zero(self):
        for a, b in product(range(-24, 25), repeat=2):
            divisor, x, y = nt.extended_gcd(a, b)
            self.assertEqual(divisor, gcd(a, b))
            self.assertEqual(a * x + b * y, divisor)

    def test_sieves_and_factorizations_against_trial_definitions(self):
        primes = [n for n in range(2, 501) if all(n % d for d in range(2, n))]
        for limit in (*range(40), 121, 169, 500):
            expected = [p for p in primes if p <= limit]
            self.assertEqual(nt.eratosthenes(limit), expected)
            self.assertEqual(nt.atkin(limit), expected)
        for n in (1, 2, 27, 49, 91, 360, 1024, 1009 * 1013):
            for method in ("trial", "fermat", "pollard"):
                factors = nt.factorize(n, method)
                self.assertEqual(prod(factors), n)
                self.assertEqual(factors, sorted(factors))
                for p in factors:
                    self.assertTrue(all(p % d for d in range(2, p)))

    def test_totient_inverse_and_linear_congruence_by_enumeration(self):
        self.assertEqual(nt.totient(1), 1)
        for m in range(2, 18):
            self.assertEqual(nt.totient(m), sum(gcd(a, m) == 1 for a in range(m)))
            for a in range(-3, m):
                expected = next((x for x in range(m) if a*x % m == 1), None)
                self.assertEqual(nt.inverse_mod(a, m), expected)
                for b in range(m):
                    roots = [x for x in range(m) if (a*x-b) % m == 0]
                    self.assertEqual(nt.linear_congruence(a, b, m), roots)

    def test_chinese_remainder_systems_and_conflicts(self):
        for m, n in product(range(2, 8), repeat=2):
            modulus = lcm(m, n)
            for a, b in product(range(m), range(n)):
                root = next((x for x in range(modulus) if x % m == a and x % n == b), None)
                self.assertEqual(nt.chinese_remainders(((a, m), (b, n))),
                                 None if root is None else (root, modulus))
        self.assertEqual(nt.chinese_remainders(((2, 3), (3, 5), (2, 7))), (23, 105))

    def test_modular_powers_roots_and_exponential_orbits(self):
        for m in range(2, 17):
            for a in range(-1, m):
                actual = [nt.power_mod(a, k, m) for k in range(3 * m)]
                expected = [pow(a, k, m) for k in range(3 * m)]
                self.assertEqual(actual, expected)
                for target in range(m):
                    indices = [k for k, value in enumerate(expected) if value == target]
                    result = nt.exponential_congruence(a, target, m)
                    if not indices:
                        self.assertIsNone(result)
                    else:
                        distance = indices[1] - indices[0] if len(indices) > 1 else None
                        self.assertEqual(result, (indices[0], distance))
            for exponent, b in product(range(1, 5), range(m)):
                expected = [a for a in range(m) if pow(a, exponent, m) == b]
                self.assertEqual(nt.power_congruence(exponent, b, m), expected)

    def test_primitive_roots_and_residue_sets(self):
        for m in range(2, 101):
            units = {a for a in range(m) if gcd(a, m) == 1}
            generator, residues = nt.reduced_residues(m)
            self.assertEqual(set(residues), units)
            self.assertEqual(len(residues), len(units))
            generators = [g for g in sorted(units)
                          if {pow(g, j, m) for j in range(len(units))} == units]
            self.assertEqual(generator, next(iter(generators), None))

    def test_symbols_against_squares_and_prime_factor_definition(self):
        def by_squares(a, p):
            a %= p
            if a == 0:
                return 0
            return 1 if any(x*x % p == a for x in range(1, p)) else -1

        for a in range(-14, 32):
            for p in (3, 5, 7, 11, 13, 17, 19, 23):
                self.assertEqual(nt.legendre(a, p), by_squares(a, p))
            for n in range(1, 34, 2):
                expected = prod(by_squares(a, p) for p in nt.trial_factors(n))
                self.assertEqual(nt.jacobi(a, n), expected)


class AlgebraAlgorithms(unittest.TestCase):
    def test_orders_subgroups_and_partition_axioms(self):
        for m, multiplication in product(range(2, 10), (False, True)):
            elements, identity, combine = al.residue_group(m, multiplication)
            orders = al.element_orders(m, multiplication)
            for x in elements:
                current = x
                for order in range(1, len(elements) + 1):
                    if current == identity:
                        break
                    current = combine(current, x)
                self.assertEqual(orders[x], order)
            observed = dict(al.group_decomposition(m, multiplication))
            reference = set()
            for size in range(1, len(elements) + 1):
                for h in combinations(elements, size):
                    if identity in h and all(combine(x, y) in h for x, y in product(h, repeat=2)):
                        reference.add(h)
            self.assertEqual(set(observed), reference)
            for h, cosets in observed.items():
                self.assertEqual(sorted(x for c in cosets for x in c), elements)
                self.assertTrue(all(len(c) == len(h) for c in cosets))

    def test_polynomial_division_and_monic_bezout(self):
        for p in (2, 3, 5, 7):
            for middle in range(p):
                f, g = (1, middle, 1, 1), (1, 1, 1)
                quotient, remainder = al.poly_divmod(f, g, p)
                recomposed = al.poly_add(al.poly_multiply(g, quotient, p), remainder, p)
                self.assertEqual(recomposed, f)
                self.assertLess(len(remainder), len(g))
                divisor, u, v = al.poly_extended_gcd(f, g, p)
                bezout = al.poly_add(al.poly_multiply(f, u, p), al.poly_multiply(g, v, p), p)
                self.assertEqual(bezout, divisor)
                self.assertEqual(divisor[-1], 1)
                self.assertEqual(al.poly_divmod(f, divisor, p)[1], (0,))
                self.assertEqual(al.poly_divmod(g, divisor, p)[1], (0,))

    def test_extension_fields_and_cayley_rows(self):
        fields = [(2, (1, 1, 1)), (3, (1, 0, 1)), (5, (2, 0, 1)), (7, (1, 0, 1))]
        for p, g in fields:
            field = al.PolynomialField(p, g)
            addition, multiplication = al.cayley_tables(field)
            self.assertEqual(len(addition[0]), p*p)
            self.assertEqual(len(multiplication[0]), p*p - 1)
            for elements, rows in (addition, multiplication):
                for row in rows:
                    self.assertEqual(set(row), set(elements))
            for x in multiplication[0]:
                self.assertEqual(field.multiplication(x, field.inverse(x)), (1,))
        with self.assertRaises(ValueError):
            al.PolynomialField(2, (1, 0, 1))

    def test_curve_orders_against_enumeration_and_extension_count(self):
        for curve, size in ((al.Curve(5, 1, 1), 9), (al.Curve(7, 0, 3), 13)):
            expected = {None}
            expected.update((x, y) for x, y in product(range(curve.p), repeat=2)
                            if (y*y - x**3 - curve.a*x - curve.b) % curve.p == 0)
            self.assertEqual(set(curve.points()), expected)
            self.assertEqual(len(expected), size)
            for start in expected:
                point, count = start, 1
                while point is not None:
                    point = curve.addition(point, start)
                    count += 1
                    self.assertLessEqual(count, size)
                self.assertEqual(al.point_order(curve, start, size), count)
        field = al.PolynomialField(5, (2, 0, 1))
        points = field.elements()
        observed = 1 + sum(field.power(y, 2) == field.addition(
            field.addition(field.power(x, 3), x), (1,)
        ) for x, y in product(points, repeat=2))
        self.assertEqual(al.extension_order(5, 9, 2), observed)
        self.assertEqual(al.extension_order(7, 13, 3), 364)
        with self.assertRaises(ValueError):
            al.Curve(5, 1, 1).addition((1, 1), (0, 1))
        with self.assertRaises(ValueError):
            al.extension_order(5, 20, 2)


class GeneratorAndSchemes(unittest.TestCase):
    def test_full_period_criterion_against_actual_cycles(self):
        for m in range(2, 13):
            for a, c in product(range(m), repeat=2):
                for seed in (0, m - 1):
                    sequence, start, period = sc.lcg_cycle(a, c, m, seed)
                    self.assertEqual(len(set(sequence)), len(sequence))
                    self.assertEqual((a * sequence[-1] + c) % m, sequence[start])
                    self.assertEqual(all(sc.full_lcg_period(a, c, m)), period == m)

    def test_rsa_uses_provided_primes_and_handles_nonunits(self):
        self.assertEqual(sc.rsa_roundtrip(61, 53, 17, 65), (3233, 3120, 2753, 2790, 65))
        for message in range(55):
            self.assertEqual(sc.rsa_roundtrip(5, 11, 3, message)[-1], message)
        with self.assertRaises(ValueError):
            sc.rsa_roundtrip(11, 11, 7, 1)
        self.assertTrue(sc.rsa_parameter_audit(101, 103, 8743)["малая разность p и q"])

    def test_three_elgamal_schemes_restore_messages(self):
        for d, k, message in product(range(1, 10), range(1, 10), range(1, 11)):
            self.assertEqual(sc.elgamal(11, 2, d, k, message)[-1], message)
        curve = al.Curve(5, 1, 1)
        for d, k, message in product((1, 3, 4), (1, 3, 7), curve.points()):
            self.assertEqual(sc.curve_elgamal(curve, (0, 1), d, k, message)[-1], message)
        for p, g, h in ((2, (1, 1, 1), (0, 1)), (3, (1, 0, 1), (1, 1))):
            values = al.PolynomialField(p, g).elements()[1:]
            for d, k, message in product(range(1, len(values)), range(1, len(values)), values):
                self.assertEqual(sc.polynomial_elgamal(p, g, h, d, k, message)[-1], message)


if __name__ == "__main__":
    unittest.main(verbosity=2)
