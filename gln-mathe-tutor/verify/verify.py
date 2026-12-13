"""Independent verification of all model solutions with SymPy.

Every expected answer of the app (dumped by `npm test` into verify/answers.json)
is recomputed here from the ORIGINAL functions of the material – without using
any number from the app. Run:  python3 verify/verify.py
"""
import json
import math
import sys
from pathlib import Path

from sympy import (Rational as R, atan, deg, diff, expand, integrate, nsimplify,
                   pi, solve, sqrt, symbols, Poly, real_roots)
from sympy.parsing.sympy_parser import (convert_xor, implicit_multiplication_application,
                                        parse_expr, standard_transformations)

x, a = symbols('x a')
T = standard_transformations + (implicit_multiplication_application, convert_xor)


def P(s):
    return parse_expr(s.replace('t', 'x'), transformations=T, local_dict={'x': x})


def angle(m):
    return float(deg(atan(m)))


def zeros(f):
    return sorted(float(r) for r in set(real_roots(Poly(expand(f), x))))


def area(f, g=0):
    d = expand(f - g)
    pts = zeros(d)
    return sum(abs(integrate(d, (x, p, q))) for p, q in zip(pts, pts[1:]))


def area_on(f, lo, hi):
    pts = [lo] + [z for z in zeros(f) if lo < z < hi] + [hi]
    return sum(abs(integrate(f, (x, nsimplify(p), nsimplify(q)))) for p, q in zip(pts, pts[1:]))


E = {}  # key -> ('num', value) | ('nums', [values]) | ('expr', sympy) | ('anti', integrand)

# ───────────── ILA S. 101: graph traced, f'(x) zeros ─────────────
ila1 = R(-7, 160) * (x**2 - 1) * (x**2 - 17)
E['ila-1/1/b'] = ('nums', zeros(diff(ila1, x)))

# ───────────── ILA S. 102/103 Carport ─────────────
av = solve(a * (0 - 3)**2 * (0 - R(39, 4)) - R(3, 2), a)[0]
car_f = av * (x - 3)**2 * (x - R(39, 4))
car_d = -car_f + 4
E['ila-2/2.1.1/c'] = ('num', av)
E['ila-2/2.1.1/d'] = ('expr', expand((x - 3)**2))
E['ila-2/2.1.1/e'] = ('expr', expand((x - 3)**2 * (x - R(39, 4))))
E['ila-2/2.1.1/f'] = ('num', expand(car_f).coeff(x, 1))
E['ila-2/2.1.2/b'] = ('num', car_d.subs(x, 0))
E['ila-2/2.2.1/a'] = ('num', car_d.subs(x, 0))
crit = sorted(solve(diff(car_d, x), x))
E['ila-2/2.2.1/b'] = ('num', crit[0])            # roof highest at the local maximum
E['ila-2/2.2.1/c'] = ('num', car_d.subs(x, crit[0]))
E['ila-2/2.2.1/d'] = ('num', R(93, 10))          # from the drawing: roof from -0,3 to 9
E['ila-2/2.3.1/a'] = ('num', car_d.subs(x, 0))
E['ila-2/2.3.2/b'] = ('expr', expand(diff(car_d, x)))
E['ila-2/2.3.2/c'] = ('expr', expand(diff(car_d, x, 2)))
xw = solve(diff(car_d, x, 2), x)[0]
E['ila-2/2.3.2/d'] = ('num', xw)
E['ila-2/2.3.2/e'] = ('num', diff(car_d, x, 3))
E['ila-2/2.3.3/a'] = ('num', diff(car_d, x).subs(x, xw))
E['ila-2/2.3.3/b'] = ('num', abs(angle(diff(car_d, x).subs(x, xw))))

# ───────────── ILA S. 104 Aufgabe 3 ─────────────
h3 = -R(1, 4) * x**3 + R(3, 4) * x**2 + R(3, 4) * x - R(7, 2)
H3 = integrate(h3, x)
E['ila-3/3.1/a'] = ('nums', [-2, 3])             # bounds of the marked area (from the figure)
E['ila-3/3.1/c'] = ('anti', h3)
E['ila-3/3.1/d'] = ('num', H3.subs(x, 3))
E['ila-3/3.1/e'] = ('num', H3.subs(x, -2))
E['ila-3/3.1/f'] = ('num', integrate(h3, (x, -2, 3)))
E['ila-3/3.1/g'] = ('num', area_on(h3, -2, 3))
E['ila-3/3.3/a'] = ('num', (-h3).subs(x, 0))     # constant term of -h(x)
E['ila-3/3.3/b'] = ('expr', expand(-h3 - 3))      # mirror at x-axis, then 3 down

# ───────────── ILA S. 105 Aufgabe 4 ─────────────
h4 = x**4 / 8 - R(9, 8) * x**2 + 3
H4 = integrate(h4, x)
E['ila-4/4/b'] = ('anti', h4)
E['ila-4/4/c'] = ('num', H4.subs(x, 3))
E['ila-4/4/d'] = ('num', H4.subs(x, -2))
E['ila-4/4/e'] = ('num', area_on(h4, -2, 3))

# ───────────── ILA S. 106 Aufgabe 5 ─────────────
h5 = -x**4 / 9 + 2 * x**2 - 9
E['ila-5/5.1/a'] = ('nums', zeros(h5))
E['ila-5/5.1/b'] = ('anti', h5)
E['ila-5/5.1/c'] = ('num', integrate(h5, x).subs(x, 3))
E['ila-5/5.1/d'] = ('num', integrate(h5, x).subs(x, -3))
E['ila-5/5.1/e'] = ('num', integrate(h5, (x, -3, 3)))
E['ila-5/5.1/f'] = ('num', area_on(h5, -3, 3))
E['ila-5/5.2/b'] = ('num', integrate(h5, (x, 1, 2)))

# ───────────── ILA Aufgabe 6 ─────────────
E['ila-6/a/a'] = ('anti', x**2)
E['ila-6/a/b'] = ('nums', [-1, 1])
E['ila-6/a/c'] = ('num', solve(R(1, 3) * 1**3 + a, a)[0])          # F(1) = 0
E['ila-6/a/d'] = ('num', solve(R(1, 3) * (-1)**3 + a, a)[0])       # F(-1) = 0
E['ila-6/b/a'] = ('anti', -3 * x + 4)
E['ila-6/b/b'] = ('num', 0)
E['ila-6/b/c'] = ('anti', -R(3, 2) * x**2 + 4 * x)
E['ila-6/b/d'] = ('num', -2)

# ───────────── ILA S. 107 Aufgabe 7 ─────────────
f7 = R(2, 5) * x**3 - R(18, 5) * x
w7 = solve(diff(f7, x, 2), x)[0]
m7 = diff(f7, x).subs(x, w7)
E['ila-7/7.1/a'] = ('expr', diff(f7, x))
E['ila-7/7.1/b'] = ('expr', diff(f7, x, 2))
E['ila-7/7.1/c'] = ('num', w7)
E['ila-7/7.1/d'] = ('num', f7.subs(x, w7))
E['ila-7/7.1/e'] = ('num', m7)
E['ila-7/7.1/f'] = ('expr', m7 * (x - w7) + f7.subs(x, w7))
E['ila-7/7.2/a'] = ('num', m7)
E['ila-7/7.2/b'] = ('num', -1 / m7)
E['ila-7/7.2/c'] = ('expr', -1 / m7 * (x - w7) + f7.subs(x, w7))

# ───────────── ILA S. 107/108 Aufgabe 8 ─────────────
f8d = -R(1, 2) * (x + 5) * (x - 1)
E['ila-8/8.1.2/a'] = ('num', -5)   # VZW - -> + : minimum
E['ila-8/8.1.2/b'] = ('num', solve(diff(f8d, x), x)[0])
E['ila-8/8.1.2/c'] = ('num', 1)
hb = -x**3 / 288 + a * x**2
av8 = solve(diff(hb, x).subs(x, 12), a)[0]
ball = hb.subs(a, av8)
E['ila-8/8.2.1/b'] = ('num', av8)
E['ila-8/8.2.2/a'] = ('expr', diff(ball, x))
E['ila-8/8.2.2/b'] = ('num', diff(ball, x).subs(x, 5))
E['ila-8/8.2.2/c'] = ('num', angle(diff(ball, x).subs(x, 5)))
E['ila-8/8.2.3/a'] = ('num', ball.subs(x, 9))

# ───────────── extended questions on original functions ─────────────
E['x-carport-extrem/e/a'] = ('num', 39)
E['x-carport-extrem/e/b'] = ('nums', [float(c) for c in crit])
E['x-carport-extrem/e/d'] = ('num', car_d.subs(x, crit[0]))
E['x-carport-extrem/e/e'] = ('num', car_d.subs(x, crit[1]))
E['x-h5-kurve/k/a'] = ('expr', diff(h5, x))
E['x-h5-kurve/k/b'] = ('nums', zeros(diff(h5, x)))
E['x-h5-kurve/k/d'] = ('nums', zeros(diff(h5, x, 2)))
E['x-h5-kurve/k/e'] = ('num', h5.subs(x, sqrt(3)))
E['x-f7/wp/a'] = ('nums', zeros(diff(f7, x)))
E['x-f7/wp/b'] = ('num', w7)
E['x-f7/winkel/a'] = ('num', m7)
E['x-f7/winkel/b'] = ('num', angle(m7))

# ───────────── Script S. 109–113 ─────────────
s1f, s1g = x**2 - 2 * x + 1, x + 1
d1 = s1f - s1g
E['s1a/1-2/a'] = ('nums', zeros(d1))
E['s1a/1-2/c'] = ('num', area(s1f, s1g))
E['s1a/3/a'] = ('expr', expand(d1))
E['s1a/3/b'] = ('nums', zeros(d1))
E['s1a/3/c'] = ('anti', d1)
E['s1a/3/d'] = ('num', integrate(d1, (x, 0, 3)))
E['s1a/3/e'] = ('num', area(s1f, s1g))
E['s1b/1-2/c'] = ('num', area_on(d1, -1, 2))
E['s1b/3/a'] = ('anti', d1)
E['s1b/3/b'] = ('num', integrate(d1, (x, -1, 0)))
E['s1b/3/c'] = ('num', integrate(d1, (x, 0, 2)))
E['s1b/3/d'] = ('num', area_on(d1, -1, 2))
d2a = -x**2 + R(5, 2) - R(3, 2)
E['s2a/2/a'] = ('nums', zeros(d2a))
E['s2a/2/b'] = ('expr', d2a)
E['s2a/2/c'] = ('anti', d2a)
E['s2a/2/d'] = ('num', area_on(d2a, 0, 1))       # interval [0; 1] from the task
d2b = -x**2 + 2 - x
E['s2b/2/a'] = ('nums', zeros(d2b))
E['s2b/2/b'] = ('expr', d2b)
E['s2b/2/c'] = ('anti', d2b)
E['s2b/2/d'] = ('num', integrate(d2b, x).subs(x, -2))
E['s2b/2/e'] = ('num', area(d2b))
s3f = -x**3 / 8 + R(3, 2) * x + 2
bb = 2
s3g = -R(1, 2) * x + bb
E['s3/3.1/a'] = ('num', s3f.subs(x, 0))          # g(0) = f(0) -> b
E['s3/3.1/b'] = ('num', s3g.subs(x, 4))
d3 = expand(s3f - s3g)
E['s3/3.2/a'] = ('expr', d3)
E['s3/3.2/b'] = ('nums', zeros(d3))
E['s3/3.2/c'] = ('anti', d3)
E['s3/3.2/d'] = ('num', integrate(d3, (x, -4, 0)))
E['s3/3.2/e'] = ('num', integrate(d3, (x, 0, 4)))
E['s3/3.2/f'] = ('num', area(s3f, s3g))
E['s3/3.3/a'] = ('expr', diff(s3f, x))
E['s3/3.3/b'] = ('num', diff(s3f, x).subs(x, 0))
E['s3/3.3/c'] = ('num', -1 / diff(s3f, x).subs(x, 0))

# ───────────── Script S. 114 Aktie ─────────────
r = -x**2 / 8 + R(5, 4) * x + 3
Rr = integrate(r, x)
E['s-aktie/a/a'] = ('num', max(zeros(r)))
E['s-aktie/a/b'] = ('num', solve(diff(r, x), x)[0])
E['s-aktie/b/a'] = ('anti', r)
E['s-aktie/b/b'] = ('num', integrate(r, (x, 0, 12)))
E['s-aktie/b/c'] = ('num', 33 + integrate(r, (x, 0, 12)))
E['s-aktie/b/d'] = ('num', integrate(r, (x, 0, 20)))
E['s-aktie/b/e'] = ('num', 33 + integrate(r, (x, 0, 20)))
E['s-aktie/c/b'] = ('num', max(zeros(Rr)))

# ───────────── Script Pflanze ─────────────
pfl = x**2 * (10 - x)**2 / 100
E['s-pflanze/a/b'] = ('num', solve(diff(pfl, x), x)[1])
E['s-pflanze/a/c'] = ('num', pfl.subs(x, 5))
E['s-pflanze/b/a'] = ('expr', expand(pfl))
E['s-pflanze/b/b'] = ('anti', pfl)
E['s-pflanze/b/c'] = ('num', integrate(pfl, (x, 0, 10)))
E['s-pflanze/b/d'] = ('num', 80 + integrate(pfl, (x, 0, 10)))

# ───────────── Script S. 116 ─────────────
f116 = R(3, 4) * (x + 1)**2 * (x - 2)
E['s-flaeche116/a/a'] = ('nums', zeros(f116))
E['s-flaeche116/a/b'] = ('num', area(f116))
E['s-flaeche116/b/b'] = ('num', solve(a * (0 + 1)**2 * (0 - 2) + R(3, 2), a)[0])
E['s-flaeche116/b/c'] = ('expr', expand(f116))
E['s-flaeche116/b/d'] = ('num', area(f116))

# ───────────── Script Wasserbecken ─────────────
wd = -x**2 / 4 + 2 * x - 3
W = integrate(wd, x) + 10
E['s-wasser/a/a'] = ('nums', zeros(wd))
E['s-wasser/b/a'] = ('num', 2)
E['s-wasser/b/b'] = ('num', 6)
E['s-wasser/c/a'] = ('num', solve(diff(wd, x), x)[0])
E['s-wasser/c/b'] = ('num', wd.subs(x, 4))
E['s-wasser/I/c'] = ('num', area_on(wd, 0, 7))   # I2 = integral of |f'| over [0; 7]
E['s-wasser/d/a'] = ('num', wd.subs(x, 0))
E['s-wasser/e/a'] = ('anti', wd)
E['s-wasser/e/b'] = ('num', integrate(wd, (x, 0, 6)))
E['s-wasser/f/a'] = ('num', integrate(wd, (x, 0, 7)))
E['s-wasser/f/b'] = ('num', W.subs(x, 7))

# ───────────── Script Rakete ─────────────
rd = -R(40, 3) * x**2 + 40 * x
E['s-rakete/I/a'] = ('anti', rd)
E['s-rakete/I/b'] = ('num', integrate(rd, x).subs(x, 0))
E['s-rakete/I/d'] = ('num', integrate(rd, (x, 0, 3)))

# ───────────── new tasks ─────────────
n2 = a * (x + 2)**2 * (x - 4)
an2 = solve(n2.subs(x, 0) + 4, a)[0]
n2 = n2.subs(a, an2)
E['n-m2/a/b'] = ('num', an2)
E['n-m2/a/c'] = ('expr', expand(n2))
E['n-m2/b/a'] = ('nums', zeros(diff(n2, x)))
E['n-m2/b/b'] = ('num', n2.subs(x, 2))
n3 = x**3 - 3 * x**2 + 3 * x + 1
E['n-m3/1/a'] = ('expr', diff(n3, x))
E['n-m3/1/b'] = ('nums', zeros(diff(n3, x)))
E['n-m3/1/c'] = ('num', diff(n3, x, 2).subs(x, 1))
E['n-m3/1/d'] = ('num', diff(n3, x, 3).subs(x, 1))
E['n-m3/1/e'] = ('num', n3.subs(x, 1))
n4 = x**2 - 4 * x + 5
E['n-m4/a/a'] = ('num', n4.subs(x, 3))
E['n-m4/a/b'] = ('num', diff(n4, x).subs(x, 3))
E['n-m4/a/c'] = ('expr', diff(n4, x).subs(x, 3) * (x - 3) + n4.subs(x, 3))
E['n-m4/b/a'] = ('num', -1 / diff(n4, x).subs(x, 3))
E['n-m4/b/b'] = ('expr', -1 / diff(n4, x).subs(x, 3) * (x - 3) + n4.subs(x, 3))
n5 = -x**3 / 27 + x**2 / 3
E['n-m5/a/a'] = ('num', n5.subs(x, 6))
E['n-m5/b/a'] = ('expr', diff(n5, x))
E['n-m5/b/b'] = ('num', diff(n5, x).subs(x, 1))
E['n-m5/b/c'] = ('num', angle(diff(n5, x).subs(x, 1)))
E['n-m5/c/a'] = ('num', solve(diff(n5, x, 2), x)[0])
E['n-m5/c/b'] = ('num', angle(diff(n5, x).subs(x, 3)))
n6 = x**3 - 4 * x
E['n-m6a/1/a'] = ('nums', zeros(n6))
E['n-m6a/1/b'] = ('anti', n6)
E['n-m6a/1/c'] = ('num', integrate(n6, (x, -2, 0)))
E['n-m6a/1/d'] = ('num', integrate(n6, (x, 0, 2)))
E['n-m6a/1/e'] = ('num', area(n6))
p6 = -3 * x**2 + 24 * x - 36
E['n-m6b/a/a'] = ('num', p6.subs(x, 0))
E['n-m6b/b/a'] = ('nums', zeros(p6))
E['n-m6b/b/b'] = ('anti', p6)
E['n-m6b/b/c'] = ('num', 100 + integrate(p6, (x, 0, 2)))
E['n-m6b/c/a'] = ('num', integrate(p6, (x, 0, 6)))
f7a, g7a = x**2 / 2 - 2, x + 2
E['n-m7a/1/a'] = ('expr', f7a - g7a)
E['n-m7a/1/b'] = ('nums', zeros(f7a - g7a))
E['n-m7a/1/c'] = ('anti', f7a - g7a)
E['n-m7a/1/d'] = ('num', area(f7a, g7a))
f7b, g7b = x**3 / 4 - x, 3 * x
E['n-m7b/1/a'] = ('expr', f7b - g7b)
E['n-m7b/1/b'] = ('nums', zeros(f7b - g7b))
E['n-m7b/1/c'] = ('num', integrate(f7b - g7b, (x, -4, 0)))
E['n-m7b/1/d'] = ('num', area(f7b, g7b))

# ───────────── quiz and explanation checks ─────────────
q = lambda k, v: E.__setitem__(k, v)  # noqa: E731
q('quiz/m1/q4', ('num', 1))                       # f'=-(x-1)(x-4): - -> + at 1
q('quiz/m1/q5', ('num', solve(diff(-(x - 1) * (x - 4), x), x)[0]))
q('quiz/m2/q1', ('nums', zeros(2 * (x + 1) * (x - 3))))
q('quiz/m2/q3', ('num', (x**3 - 2 * x + R(3, 2)).subs(x, 0)))
q('quiz/m2/q4', ('num', solve(a * (0 - 1) * (0 - 4) + 8, a)[0]))
q('quiz/m2/q5', ('expr', expand((x - 1)**2 * (x + 2))))
q('quiz/m2/q7', ('num', solve(a * 9 * (3 - 6) + 27, a)[0]))
aq = solve(a * 2 * (-2) * (-4) + 8, a)[0]
q('quiz/m2/q8', ('expr', expand(aq * (x + 2) * (x - 2) * (x - 4))))
q('explain/m2/0', ('nums', [-1, 3]))
q('explain/m2/1', ('num', -2))
q('explain/m2/2', ('expr', expand((x - 1) * (x + 3))))
c3 = x**3 - 3 * x
q('quiz/m3/q1', ('expr', diff(c3, x)))
q('quiz/m3/q4', ('nums', zeros(diff(c3, x))))
q('quiz/m3/q5', ('num', c3.subs(x, -1)))
q('quiz/m3/q7', ('num', zeros(diff(x**3 + 3 * x**2 + 3 * x - 1, x))[0]))
q('quiz/m3/q8', ('num', car_d.subs(x, R(15, 2))))
q('explain/m3/1', ('num', solve(diff(c3, x, 2), x)[0]))
q('quiz/m4/q1', ('num', R(-1, 2)))
q('quiz/m4/q4', ('expr', 2 * (x - 1) + 1))
q('quiz/m4/q5', ('expr', -R(1, 2) * (x - 1) + 1))
q('quiz/m4/q6', ('expr', diff(f7, x).subs(x, 3) * (x - 3) + f7.subs(x, 3)))
q('quiz/m4/q7', ('expr', -1 / diff(s3f, x).subs(x, 0) * x + s3f.subs(x, 0)))
q('explain/m4/0', ('expr', 2 * x - 1))
q('explain/m4/1', ('num', R(-1, 4)))
q('quiz/m5/q2', ('num', 45))
q('quiz/m5/q3', ('num', 3))
q('quiz/m5/q4', ('num', angle(R(1, 2))))
q('quiz/m5/q5', ('num', angle(3)))
q('quiz/m5/q6', ('num', abs(angle(R(-1, 5)))))
q('quiz/m5/q7', ('num', angle(diff(ball, x).subs(x, 3))))
q('quiz/m5/q8', ('num', angle(diff(car_d, x).subs(x, 0))))
q('explain/m5/0', ('num', 45))
q('explain/m5/1', ('num', angle(3)))
q('quiz/m6/q1', ('anti', 3 * x**2))
q('quiz/m6/q2', ('anti', 4 * x**3 - 2 * x + 5))
q('quiz/m6/q3', ('num', integrate(3 * x**2, (x, 0, 2))))
q('quiz/m6/q4', ('num', integrate(x**2 - 1, (x, -1, 2))))
q('quiz/m6/q5', ('num', area(-x**2 + 4)))
q('quiz/m6/q6', ('num', 5 + integrate(2 * x + 3, (x, 0, 2))))
q('quiz/m6/q7', ('num', area_on(x**3 - 4 * x, 0, 3)))
q('quiz/m6/q8', ('num', integrate(r, (x, 12, 20))))
q('explain/m6/0', ('anti', 4 * x**3 - 2 * x + 5))
q('explain/m6/1', ('num', 8))
q('explain/m6/2', ('num', 6))
q('quiz/m7/q1', ('nums', zeros(x**2 - x)))
q('quiz/m7/q4', ('num', area(x**2, x)))
q('quiz/m7/q5', ('expr', (x**2 - x - 1) - (x + 2)))
q('quiz/m7/q6', ('num', area(-x**2 + 3, -1)))
q('quiz/m7/q7', ('num', area(x**2 - x - 1, x + 2)))
q('explain/m7/1', ('expr', (x**2 - x - 1) - (x + 2)))
q('quiz/m1/q1', ('num', 0))
q('explain/m1/0', ('num', 0))
q('explain/m1/4', ('num', 2))


def main():
    ans = json.loads(Path(__file__).with_name('answers.json').read_text())
    bad, ok, skipped = [], 0, []
    for k, v in ans.items():
        if v['kind'] in ('choice', 'tf'):
            continue
        if k not in E or E[k][1] is None:
            skipped.append(k)
            continue
        kind, exp = E[k]
        try:
            if v['kind'] == 'num':
                # rounded answers (e.g. angles 14,554°) are compared with their own tolerance
                good = abs(float(v['value']) - float(exp)) <= max(1e-6, v.get('tol', 0) / 2)
            elif v['kind'] == 'nums':
                good = len(v['values']) == len(exp) and all(math.isclose(float(p), float(q), abs_tol=1e-6) for p, q in zip(sorted(v['values']), sorted(exp)))
            elif kind == 'anti':
                good = expand(diff(P(v['expr']), x) - exp) == 0
            else:
                good = expand(P(v['expr']) - exp) == 0
        except Exception as e:  # pragma: no cover
            good = False
            exp = f'{exp} ({e})'
        if good:
            ok += 1
        else:
            bad.append((k, v, exp))
    print(f'{ok} Ergebnisse unabhängig bestätigt.')
    if skipped:
        print('Nicht automatisch geprüft:', ', '.join(skipped))
    for k, v, exp in bad:
        print('ABWEICHUNG', k, v, '->', exp)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
