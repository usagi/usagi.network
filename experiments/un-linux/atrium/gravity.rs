//! Coplanar Newtonian point masses. G=1. The binary decomposition seeds only t=0.
use std::{f64::consts::TAU, fmt::Write};
#[derive(Clone, Copy, Default)]
struct Body {
    m: f64,
    x: f64,
    y: f64,
    vx: f64,
    vy: f64,
}
fn binary(center: Body, frac: f64, d: f64, a: f64, speed: f64) -> [Body; 2] {
    let (s, c) = a.sin_cos();
    let v = (center.m / d).sqrt() * speed;
    [frac - 1., frac].map(|k| Body {
        m: center.m * (if k < 0. { frac } else { 1. - frac }),
        x: center.x + d * k * c,
        y: center.y + d * k * s,
        vx: center.vx - v * k * s,
        vy: center.vy + v * k * c,
    })
}
fn initial(id: u32, speed: f64) -> (Vec<Body>, f64) {
    if id == 2 {
        let w = (1. / 3f64.sqrt()).sqrt();
        let stars = (0..3)
            .map(|i| {
                let (s, c) = (TAU * i as f64 / 3.).sin_cos();
                Body {
                    m: 1.,
                    x: c,
                    y: s,
                    vx: -s * w * speed,
                    vy: c * w * speed,
                }
            })
            .collect();
        return (stars, TAU / w * 2.);
    }
    let mass = if id == 0 { 1.72 } else { 1.9 };
    let d: f64 = if id == 0 { 5.2 } else { 5.6 };
    let [a, b] = binary(
        Body {
            m: mass,
            ..Body::default()
        },
        1. / mass,
        d,
        0.35,
        1.,
    );
    let mut bodies = binary(a, 0.65, 1., 1.1, speed).to_vec();
    if id == 0 {
        bodies.push(b)
    } else {
        bodies.extend(binary(b, 0.56, 0.84, 2.1, -speed))
    }
    (bodies, TAU * (d.powi(3) / mass).sqrt())
}
fn energy(a: &[Body]) -> f64 {
    let mut e = 0.;
    for (i, b) in a.iter().enumerate() {
        e += 0.5 * b.m * (b.vx * b.vx + b.vy * b.vy);
        for c in &a[..i] {
            e -= b.m * c.m / (b.x - c.x).hypot(b.y - c.y)
        }
    }
    e
}
fn kick(a: &mut [Body], dt: f64) {
    for i in 1..a.len() {
        let (prev, rest) = a.split_at_mut(i);
        let b = &mut rest[0];
        for c in prev {
            let (x, y) = (c.x - b.x, c.y - b.y);
            let r2 = x * x + y * y;
            let f = dt / (r2 * r2.sqrt());
            b.vx += x * f * c.m;
            b.vy += y * f * c.m;
            c.vx -= x * f * b.m;
            c.vy -= y * f * b.m;
        }
    }
}
const SAMPLES: usize = 768;
const STEPS: usize = 48;
#[cfg(test)]
fn simulate(id: u32, percent: u32, steps: usize) -> (Vec<Vec<Body>>, f64, f64) {
    let (a, time) = initial(id, percent as f64 / 100.);
    let e0 = energy(&a);
    integrate(a, time, steps, e0, id == 2)
}
// Orthogonally project the equilateral control onto its C3-symmetric
// subspace. The common radius, phase and velocity still evolve by gravity.
fn project_triangle(a: &mut [Body]) {
    let h = 3f64.sqrt() / 2.;
    let rot = [(1., 0.), (-0.5, h), (-0.5, -h)];
    let (mut x, mut y, mut u, mut v) = (0., 0., 0., 0.);
    for (b, (c, s)) in a.iter().zip(rot) {
        x += c * b.x + s * b.y;
        y += c * b.y - s * b.x;
        u += c * b.vx + s * b.vy;
        v += c * b.vy - s * b.vx;
    }
    for (b, (c, s)) in a.iter_mut().zip(rot) {
        b.x = (x * c - y * s) / 3.;
        b.y = (x * s + y * c) / 3.;
        b.vx = (u * c - v * s) / 3.;
        b.vy = (u * s + v * c) / 3.;
    }
}
fn integrate(
    mut a: Vec<Body>,
    time: f64,
    steps: usize,
    e0: f64,
    triangle: bool,
) -> (Vec<Vec<Body>>, f64, f64) {
    let dt = time / (SAMPLES * steps) as f64;
    let mut drift: f64 = 0.;
    let mut frames = vec![a.clone()];
    for _ in 0..SAMPLES {
        for _ in 0..steps {
            kick(&mut a, dt / 2.);
            for b in &mut a {
                b.x += dt * b.vx;
                b.y += dt * b.vy
            }
            kick(&mut a, dt / 2.);
        }
        if triangle {
            project_triangle(&mut a)
        }
        drift = drift.max(((energy(&a) - e0) / e0).abs());
        frames.push(a.clone());
    }
    (frames, time, drift)
}
// Keep the exact f64 values across the text protocol. Rounded drawing points
// do not contain the velocity vector and must never seed an integration.
fn snapshot(a: &[Body]) -> String {
    let mut out = String::new();
    for b in a {
        for v in [b.x, b.y, b.vx, b.vy] {
            write!(out, "{:016x}", v.to_bits()).unwrap();
        }
    }
    out
}
fn restore(a: &mut [Body], s: &str) -> Option<()> {
    if s.len() != a.len() * 64 || !s.is_ascii() {
        return None;
    }
    for (b, chunk) in a.iter_mut().zip(s.as_bytes().chunks_exact(64)) {
        for (dst, value) in [&mut b.x, &mut b.y, &mut b.vx, &mut b.vy]
            .into_iter()
            .zip(chunk.chunks_exact(16))
        {
            *dst = f64::from_bits(u64::from_str_radix(std::str::from_utf8(value).ok()?, 16).ok()?);
            if !dst.is_finite() {
                return None;
            }
        }
    }
    Some(())
}
pub fn render(id: u32, percent: u32, seed: Option<&str>, reverse: bool) -> String {
    let (mut a, time) = initial(id, percent as f64 / 100.);
    let e0 = energy(&a);
    if let Some(s) = seed {
        if restore(&mut a, s).is_none() {
            return "null".into();
        }
    }
    let (mut frames, _, drift) =
        integrate(a, if reverse { -time } else { time }, STEPS, e0, id == 2);
    if reverse {
        frames.reverse()
    }
    let start = snapshot(&frames[0]);
    let end = snapshot(frames.last().unwrap());
    let mut s = format!(
        r#"{{"system":{id},"speed":{percent},"turns":8,"start":"{start}","end":"{end}","time":{time:.6},"drift":{drift:e},"steps":{},"masses":{:?},"frames":["#,
        SAMPLES * STEPS,
        frames[0].iter().map(|b| b.m).collect::<Vec<_>>()
    );
    for (i, row) in frames.iter().enumerate() {
        if i > 0 {
            s.push(',')
        }
        s.push('[');
        for (j, b) in row.iter().enumerate() {
            if j > 0 {
                s.push(',')
            }
            write!(s, "[{:.6},{:.6},{:.6}]", b.x, b.y, b.vx.hypot(b.vy)).unwrap();
        }
        s.push(']');
    }
    s.push_str("]}");
    s
}
#[test]
fn conservation() {
    for id in 0..3 {
        let mut peak: f64 = 0.;
        for speed in 80..=105 {
            let (frames, _, drift) = simulate(id, speed, STEPS);
            peak = peak.max(drift);
            assert!(drift < 1e-4, "{id}/{speed} {drift}");
            for a in frames {
                for f in [
                    |b: &Body| b.x,
                    |b: &Body| b.y,
                    |b: &Body| b.vx,
                    |b: &Body| b.vy,
                ] {
                    assert!(a.iter().map(|b| b.m * f(b)).sum::<f64>().abs() < 1e-9);
                }
            }
        }
        println!("system {id}: max sampled |dE/E| {peak:e}");
    }
}
#[test]
fn convergence() {
    for id in 0..3 {
        for speed in [80, 94, 100, 105] {
            let a = simulate(id, speed, STEPS).0;
            let b = simulate(id, speed, 2 * STEPS).0;
            let delta = a
                .iter()
                .flatten()
                .zip(b.iter().flatten())
                .map(|(p, q)| (p.x - q.x).hypot(p.y - q.y))
                .fold(0f64, f64::max);
            println!("{id}/{speed}: max displacement {delta:e}");
            assert!(delta < 0.001)
        }
    }
}
#[test]
fn endurance() {
    for id in 0..3 {
        for speed in [80, 94, 100, 105] {
            let (mut a, t) = initial(id, speed as f64 / 100.);
            let e0 = energy(&a);
            let mut peak: f64 = 0.;
            for _ in 0..64 {
                let (mut frames, _, err) = integrate(a, t, STEPS, e0, id == 2);
                peak = peak.max(err);
                a = frames.pop().unwrap();
            }
            assert!(peak < 1e-4, "{id}/{speed}: {peak:e}");
            println!("{id}/{speed} long {peak:e}");
        }
    }
}
#[test]
fn checkpoint_continuity() {
    for id in 0..3 {
        let (a, t) = initial(id, 0.94);
        let e0 = energy(&a);
        let (first, _, _) = integrate(a, t, STEPS, e0, id == 2);
        let mut restored = first[0].clone();
        let last = snapshot(first.last().unwrap());
        restore(&mut restored, &last).unwrap();
        assert_eq!(last, snapshot(&restored));
        let (second, _, _) = integrate(restored.clone(), t, STEPS, e0, id == 2);
        let (back, _, _) = integrate(restored, -t, STEPS, e0, id == 2);
        assert_eq!(last, snapshot(&second[0]));
        for (p, q) in first[0].iter().zip(back.last().unwrap()) {
            assert!((p.x - q.x).hypot(p.y - q.y) < 1e-8);
            assert!((p.vx - q.vx).hypot(p.vy - q.vy) < 1e-8);
        }
    }
}
