//! Two readings of a rolling pen. One carrier revolution is four beats.
//! Each phrase is addressable without advancing a random generator.
use super::Machine;
use std::fmt::Write;

#[derive(Clone, Copy)]
struct Note {
    at: f64,
    voice: u8,
    key: i32,
    gate: f64,
    level: u8,
    pan: f64,
}
impl Note {
    fn new(at: f64, voice: u8, key: i32, gate: f64, level: u8) -> Self {
        Self {
            at,
            voice,
            key,
            gate,
            level,
            pan: if voice == 0 { -0.18 } else { 0.15 },
        }
    }
}

// Root, two inner voices, then the available melodic tones in ascending order.
// In Echo the paired bars admit the same melodic pitch classes, including
// common extensions. The delayed part can therefore answer literally.
const WATER: [[i32; 9]; 8] = [
    [38, 45, 54, 62, 64, 66, 69, 74, 76],
    [37, 45, 52, 61, 64, 66, 69, 73, 76],
    [31, 47, 54, 62, 66, 67, 71, 74, 79],
    [33, 45, 55, 61, 64, 67, 69, 73, 76],
    [35, 47, 50, 62, 66, 69, 71, 74, 78],
    [31, 50, 59, 62, 64, 67, 71, 74, 76],
    [40, 47, 55, 62, 64, 67, 71, 74, 76],
    [38, 45, 54, 62, 64, 66, 69, 74, 76],
];
const ECHO: [[i32; 9]; 8] = [
    [38, 45, 54, 62, 66, 69, 71, 74, 78],
    [35, 50, 57, 62, 66, 69, 71, 74, 78],
    [31, 50, 59, 62, 66, 67, 71, 74, 78],
    [30, 45, 50, 62, 66, 67, 71, 74, 78],
    [40, 47, 55, 62, 64, 67, 71, 74, 76],
    [33, 45, 52, 62, 64, 67, 71, 74, 76],
    [33, 52, 55, 61, 64, 67, 69, 73, 76],
    [38, 45, 54, 62, 64, 66, 69, 74, 76],
];

impl Machine {
    fn tides_bar(&self, bar: u32, answer: &mut Vec<Note>) -> Vec<Note> {
        let echo = self.scale == 6;
        let i = bar as usize % 8;
        let h = if echo { ECHO[i] } else { WATER[i] };
        let reach = self.offset as f64 / 100.;
        let t = bar as f64;
        let (x, y) = self.pen(t + 0.375);
        let (turns, spins) = self.period();
        // A different pickup and accent pattern for each rotation ratio.
        let phase = (bar * spins) % turns;
        let offbeat = (spins + 3 * phase / turns) % 3;
        let mut notes = vec![Note::new(
            0.,
            0,
            h[0],
            if i % 4 == 3 { 2.3 } else { 3.4 },
            58,
        )];
        if echo {
            if i % 2 == 0 || i == 7 {
                notes.push(Note::new(0.5, 0, h[1], 1.45, 36));
            }
            if i % 2 == 1 {
                notes.append(answer);
                // Leave the reply exposed; a held upper voice frames the cadence.
                let key = [71, 66, 69, 62][i / 2];
                notes.push(Note::new(0., 1, key, if i == 7 { 2.55 } else { 1.72 }, 49));
                if i == 7 {
                    notes.push(Note::new(1., 0, 57, 1.45, 34));
                }
                notes.sort_by(|a, b| a.at.total_cmp(&b.at));
                return notes;
            }
            notes.push(Note::new(2., 0, h[2], 1.4, 35));
        } else {
            // Four compound beats. Leave a full beat of silence at the ends.
            notes.push(Note::new(2. / 3., 0, h[1], 1.2, 40));
            notes.push(Note::new(1., 0, h[2], 1.45, 37));
            if i == 6 {
                notes.push(Note::new(2., 0, 33, 1.78, 52));
                notes.push(Note::new(8. / 3., 0, 55, 1.05, 34));
                notes.push(Note::new(3., 0, 61, 0.8, 37));
            } else if i % 4 != 3 {
                notes.push(Note::new(2., 0, h[1], 1.45, 43));
                notes.push(Note::new(
                    if x < 0. { 8. / 3. } else { 3. },
                    0,
                    h[2],
                    0.86,
                    33,
                ));
            }
        }
        let steps: &[f64] = if i == 7 {
            &[0.]
        } else if i == 6 {
            &[0., 1., 2., 3.]
        } else if i == 3 {
            &[0., 5. / 3.]
        } else if echo {
            match offbeat {
                0 => &[0., 0.5, 1.5, 2.5],
                1 => &[0., 1., 1.5, 3.],
                _ => &[0.5, 1.5, 2., 3.],
            }
        } else {
            match offbeat {
                0 => &[0., 2. / 3., 2., 3.],
                1 => &[0., 5. / 3., 2., 8. / 3.],
                _ => &[2. / 3., 1., 2., 11. / 3.],
            }
        };
        let mut previous = 68;
        for (j, &at) in steps.iter().enumerate() {
            if i < 6
                && steps.len() == 4
                && ((j == 1 && reach < 0.36) || (j == 3 && (reach < 0.68 || y > 40.)))
            {
                continue;
            }
            let (px, py) = self.pen(t + at / 4.);
            let target =
                64. + reach * 7. - py * (0.019 + reach * 0.034) + if i == 4 { 1.5 } else { 0. };
            let key = if i == 7 {
                62
            } else if i == 6 {
                [67, 66, 64, 61][j]
            } else if i == 3 && j == 1 {
                69
            } else {
                *h[3..]
                    .iter()
                    .min_by_key(|&&k| {
                        let leap = ((k - previous).abs() - 6).max(0);
                        ((target - k as f64).abs() * 100.) as i32
                            + leap * 145
                            + if j > 0 && k == previous { 180 } else { 0 }
                    })
                    .unwrap()
            };
            let end = steps
                .get(j + 1)
                .copied()
                .unwrap_or(if i % 4 == 3 { 2.72 } else { 3.93 });
            let mut note = Note::new(
                at,
                1,
                key,
                ((end - at) * 0.91).min(2.6),
                if j == 0 {
                    60
                } else if j == 2 {
                    55
                } else {
                    44
                },
            );
            note.pan += px / 1500.;
            notes.push(note);
            if echo && i < 6 {
                answer.push(Note {
                    voice: 0,
                    key: key - 12,
                    pan: -0.27,
                    level: note.level - 9,
                    ..note
                });
            }
            previous = key;
        }
        notes.sort_by(|a, b| a.at.total_cmp(&b.at));
        notes
    }

    pub(super) fn tides(&self, out: &mut String, bars: u32) {
        let mut answer = Vec::new();
        for bar in 0..bars {
            for (i, n) in self.tides_bar(bar, &mut answer).into_iter().enumerate() {
                if bar != 0 || i != 0 {
                    out.push(',')
                }
                write!(
                    out,
                    "[{:.6},{},{},{:.3},{:.4},{},1]",
                    bar as f64 * 4. + n.at,
                    n.voice,
                    n.key,
                    n.pan,
                    n.gate,
                    n.level
                )
                .unwrap();
            }
        }
    }
}
