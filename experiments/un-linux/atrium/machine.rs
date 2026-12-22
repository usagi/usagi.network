mod gravity;
mod tides;
#[path = "../storage.rs"]
mod storage;

fn session(cmd: &str, value: Option<&str>) -> io::Result<String> {
    let (name, limit) = match cmd {
        "READSONG" | "WRITESONG" => ("arrangement.json", 4 * 1024 * 1024),
        _ => ("session.json", 4096),
    };
    let file = storage::directory("un-orrery")?.join(name);
    if matches!(cmd, "RESTORE" | "READSONG") {
        return match std::fs::read_to_string(file) {
            Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(String::new()),
            state => state,
        };
    }
    let data = value
        .filter(|s| s.len() <= limit && s.starts_with('{') && s.ends_with('}'))
        .ok_or(io::ErrorKind::InvalidInput)?;
    storage::replace(&file, data)?;
    Ok("OK".into())
}
use std::f64::consts::TAU;
use std::fmt::Write as _;
use std::io::{self, BufRead, Write};

const RING: u32 = 120;
fn gcd(mut a: u32, mut b: u32) -> u32 {
    while b != 0 {
        (a, b) = (b, a % b)
    }
    a
}
struct Machine {
    teeth: u32,
    offset: u32,
    scale: usize,
}
impl Machine {
    fn period(&self) -> (u32, u32) {
        let g = gcd(RING, self.teeth);
        (self.teeth / g, (RING - self.teeth) / g)
    }
    // t is measured in revolutions of the carrier, clockwise on screen.
    fn pen(&self, t: f64) -> (f64, f64) {
        let r = 185. * self.teeth as f64 / RING as f64;
        let arm = r * self.offset as f64 / 100.;
        let a = t * TAU;
        let b = -a * (RING - self.teeth) as f64 / self.teeth as f64;
        (
            (185. - r) * a.cos() + arm * b.cos(),
            (185. - r) * a.sin() + arm * b.sin(),
        )
    }
    // Each carrier turn is one bar. Keep both mechanical contact grids intact.
    fn nocturne(&self, voice: usize, beat: f64, height: f64) -> (i32, f64, u32) {
        let (turns, spins) = self.period();
        let bar = beat.floor() as u32 / 4;
        let closing = bar + 1 == turns;
        // Dadd9, G6, Bm7, Asus4. End on the suspended dominant before the loop.
        let harmony = if closing { 3 } else { bar as usize % 4 };
        let tones = [
            [50, 54, 57, 62],
            [43, 47, 50, 55],
            [47, 50, 54, 57],
            [45, 50, 52, 57],
        ][harmony];
        let phase = beat % 4.;
        let density = spins as f64 / turns as f64;
        if voice == 0 {
            let slot = if phase == 0. {
                0
            } else if phase == 2. {
                2
            } else if height > 0. {
                3
            } else {
                1
            };
            let (gate, level) = if phase == 0. {
                (0.94, 69)
            } else if phase == 2. {
                (0.74, 55)
            } else {
                (0.46, 39)
            };
            return (tones[slot], gate, level);
        }
        let target = 69. + height / 185. * 8.;
        let stable = phase < 0.25 || (phase - 2.).abs() < 0.25;
        let mut note = 62;
        let mut cost = f64::INFINITY;
        for pitch in 62..=78 {
            let allowed = if stable {
                tones.iter().any(|q| q % 12 == pitch % 12)
            } else {
                [2, 4, 6, 9, 11].contains(&(pitch % 12))
            };
            let d = (target - pitch as f64).abs();
            if allowed && d < cost {
                cost = d;
                note = pitch
            }
        }
        let fade = closing && phase >= 3.;
        let gate = if fade {
            0.28
        } else if stable {
            0.88
        } else {
            0.65
        };
        let level = if fade {
            37
        } else if stable {
            76
        } else {
            58
        };
        (note, (gate / density).min(1.25), level)
    }
    // The carrier supplies the pulse. The pen shapes the music instead of
    // triggering every contact. Each eight-bar phrase meets a new rotor phase.
    fn serenade(&self, out: &mut String, bars: u32) {
        // Bass and close inner voicings: Dmaj7 A/C# Bm7 A Gmaj7 D/F# Em7 A7 Dadd9.
        let harmony = [
            [38, 50, 57, 61, 66],
            [37, 52, 57, 61, 64],
            [35, 50, 57, 59, 66],
            [33, 52, 57, 61, 64],
            [31, 50, 55, 59, 66],
            [30, 50, 57, 62, 66],
            [40, 52, 55, 59, 62],
            [38, 50, 57, 62, 64],
        ];
        let dominant = [33, 52, 55, 57, 61];
        let mut previous = 69;
        for bar in 0..bars {
            let i = (bar % 8) as usize;
            let base = 4 * bar;
            let (x, _) = self.pen(bar as f64 + 0.25);
            let mut emit = |step: f64, voice: u8, pitch: i32, pan: f64, gate: f64, level: u8| {
                if bar != 0 || step != 0. || voice != 0 {
                    out.push(',');
                }
                write!(
                    out,
                    "[{},{voice},{pitch},{pan:.3},{gate},{level},1]",
                    base as f64 + step
                )
                .unwrap();
            };
            let h = harmony[i];
            let ending = i == 3 || i == 7;
            let span = if ending {
                2.65
            } else if i == 6 {
                1.85
            } else {
                3.8
            };
            emit(0., 0, h[0], -0.12, span, 61);
            emit(0.5, 0, h[2], -0.2, 1.32, 42);
            emit(1., 0, h[3], -0.16, if ending { 1.35 } else { 0.94 }, 37);
            if i == 6 {
                emit(2., 0, dominant[0], -0.12, 1.86, 54);
                emit(2.5, 0, dominant[2], -0.18, 1.25, 40);
                emit(3., 0, dominant[4], -0.14, 0.88, 36);
            } else if !ending {
                emit(2., 0, h[1], -0.17, 1.64, 43);
                emit(2.5, 0, h[if x > 0. { 3 } else { 2 }], -0.1, 1.23, 36);
            }
            // A two-bar question returns over a different bass. Keep the
            // contour recognizable while letting the rotor bend each answer.
            let motif: &[(f64, i32, f64)] = match i {
                0 | 4 => &[(0., 69, 1.33), (1.5, 71, 0.46), (2., 74, 1.52)],
                1 | 5 => &[(0., 73, 1.8), (2., 69, 1.38)],
                2 => &[(0.5, 66, 0.9), (1.5, 69, 0.46), (2., 71, 1.56)],
                3 => &[(0., 69, 2.4)],
                6 => &[
                    (0., 67, 1.32),
                    (1.5, 66, 0.46),
                    (2., 64, 0.92),
                    (3., 61, 0.91),
                ],
                _ => &[(0., 62, 2.56)],
            };
            for &(step, center, duration) in motif {
                let (px, py) = self.pen(bar as f64 + step / 4.);
                let chord = if i == 6 && step >= 2. { dominant } else { h };
                let target = center as f64 * 0.78 + previous as f64 * 0.22 - py / 56.;
                let pitch = if i == 7 || (i == 6 && step == 3.) {
                    center
                } else {
                    (62..=76)
                        .filter(|p| {
                            if step == 1.5 {
                                [2, 4, 6, 7, 9, 11, 1].contains(&(p % 12))
                            } else {
                                chord.iter().any(|k| k % 12 == p % 12)
                            }
                        })
                        .min_by_key(|p| {
                            let leap = ((p - previous).abs() - 5).max(0);
                            ((target - *p as f64).abs() * 100.) as i32 + 140 * leap
                        })
                        .unwrap()
                };
                emit(
                    step,
                    1,
                    pitch,
                    0.13 + px / 1800.,
                    duration,
                    if ending {
                        55
                    } else if step == 1.5 {
                        43
                    } else {
                        62
                    },
                );
                previous = pitch;
            }
        }
    }
    fn score(&self) -> String {
        let (turns, spins) = self.period();
        let mut data = format!(
            r#"{{"n":{},"e":{},"turns":{turns},"spins":{spins},"points":["#,
            self.teeth, self.offset
        );
        for j in 0..turns * 360 {
            let (x, y) = self.pen(j as f64 / 360.);
            if j != 0 {
                data.push(',')
            }
            write!(data, "[{x:.2},{y:.2}]").unwrap();
        }
        data.push_str("],\"events\":[");
        if self.scale >= 4 {
            let bars = turns * 8 / gcd(turns, 8);
            if self.scale == 4 {
                self.serenade(&mut data, bars);
            } else {
                self.tides(&mut data, bars);
            }
            write!(data, "],\"bars\":{bars}").unwrap();
            if self.scale != 4 {
                write!(data, ",\"reading\":{}", self.scale).unwrap();
            }
            data.push('}');
            return data;
        }
        let scale = [[0, 3, 5, 7, 10], [0, 2, 4, 7, 9], [0, 1, 5, 7, 8]][self.scale.min(2)];
        // Four contacts per revolution for each shaft. Both sample the same pen.
        for (voice, cycles) in [turns, spins].iter().enumerate() {
            for i in 0..4 * cycles {
                let beat = i as f64 * turns as f64 / *cycles as f64;
                let (x, y) = self.pen(beat / 4.);
                let height = if voice == 0 { x } else { -y };
                let k = ((height / 185. + 1.) * 5.).round().clamp(0., 10.) as usize;
                let note = [38, 62][voice] + scale[k % 5] + 12 * (k / 5);
                if i != 0 || voice != 0 {
                    data.push(',')
                }
                if self.scale == 3 {
                    let (pitch, gate, level) = self.nocturne(voice, beat, height);
                    write!(
                        data,
                        "[{beat:.7},{voice},{pitch},{:.3},{gate:.7},{level}]",
                        x / 540.
                    )
                    .unwrap();
                } else {
                    write!(data, "[{beat:.7},{voice},{note},{:.3}]", x / 370.).unwrap();
                }
            }
        }
        data.push_str("]}");
        data
    }
}
fn leaves(cmd: &str, mut fields: std::str::SplitWhitespace<'_>) -> io::Result<String> {
    use std::fs;
    let dir = storage::directory("un-orrery")?.join("leaves");
    let valid = |id: &str| id.len() == 46 && id.bytes().all(|c| c.is_ascii_hexdigit());
    if cmd == "LEAVES" {
        let files = match fs::read_dir(dir) {
            Err(e) if e.kind() == io::ErrorKind::NotFound => return Ok(String::new()),
            result => result?,
        };
        let mut ids = Vec::new();
        for file in files {
            let name = file?.file_name();
            if let Some(id) = name
                .to_str()
                .and_then(|n| n.strip_suffix(".json"))
                .filter(|id| valid(id))
            {
                ids.push(id.to_owned());
            }
        }
        ids.sort_unstable_by(|a, b| b.cmp(a));
        return Ok(ids.join("\n"));
    }
    let id = fields
        .next()
        .filter(|id| valid(id))
        .ok_or(io::ErrorKind::InvalidInput)?;
    let file = dir.join(format!("{id}.json"));
    match cmd {
        "READLEAF" => return fs::read_to_string(file),
        "REMOVELEAF" => {
            fs::remove_file(file)?;
            fs::File::open(dir)?.sync_all()?;
        }
        "WRITELEAF" => {
            let data = fields
                .next()
                .filter(|s| {
                    s.len() <= 131072
                        && s.starts_with('{')
                        && s.ends_with('}')
                        && fields.clone().next().is_none()
                })
                .ok_or(io::ErrorKind::InvalidInput)?;
            if file.try_exists()? {
                return Err(io::ErrorKind::AlreadyExists.into());
            }
            storage::replace(&file, data)?;
        }
        _ => return Err(io::ErrorKind::InvalidInput.into()),
    }
    Ok("OK".into())
}
fn main() {
    let mut out = io::stdout().lock();
    for line in io::stdin().lock().lines().map_while(Result::ok) {
        let mut f = line.split_whitespace();
        match f.next() {
            Some(cmd @ ("RESTORE" | "CHECKPOINT" | "READSONG" | "WRITESONG")) => {
                let reply = session(cmd, f.next()).unwrap_or_else(|e| format!("ERROR {e}"));
                write!(out, "{reply}\0").unwrap()
            }
            Some(cmd @ ("LEAVES" | "READLEAF" | "WRITELEAF" | "REMOVELEAF")) => {
                let reply = leaves(cmd, f).unwrap_or_else(|e| format!("ERROR {e}"));
                write!(out, "{reply}\0").unwrap()
            }
            Some("PID") => write!(out, "{}\0", std::process::id()).unwrap(),
            Some("ORBIT") => {
                let mut args = f.by_ref().take(2).map(|s| s.parse::<u32>().ok());
                match (args.next().flatten(), args.next().flatten()) {
                    (Some(id @ 0..=2), Some(speed @ 80..=105)) => {
                        let reverse = f.next() == Some("-");
                        write!(out, "{}\0", gravity::render(id, speed, f.next(), reverse)).unwrap()
                    }
                    _ => write!(out, "null\0").unwrap(),
                }
            }
            Some("SCORE") => {
                let args: Vec<_> = f.filter_map(|s| s.parse::<u32>().ok()).collect();
                match args.as_slice() {
                    &[teeth @ 30..=80, offset @ 10..=100, scale @ 0..=6]
                        if gcd(teeth, RING) >= 3 =>
                    {
                        let score = Machine {
                            teeth,
                            offset,
                            scale: scale as usize,
                        }
                        .score();
                        write!(out, "{score}\0").unwrap()
                    }
                    _ => write!(out, "null\0").unwrap(),
                }
            }
            _ => write!(out, "null\0").unwrap(),
        }
        out.flush().unwrap();
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn closure() {
        for teeth in 30..=80 {
            let m = Machine {
                teeth,
                offset: 87,
                scale: 0,
            };
            let (t, s) = m.period();
            assert_eq!(gcd(t, s), 1);
            let (x, y) = m.pen(t as f64);
            assert!((x - m.pen(0.).0).abs() < 1e-9 && y.abs() < 1e-9);
        }
    }
}
