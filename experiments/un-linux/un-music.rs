mod common;
mod storage;
use std::os::unix::net::UnixDatagram;
use std::{fs, io};
include!(".build/tracks.rs");

#[derive(Clone)]
struct Record {
    id: String,
    title: String,
    edition: String,
}

fn record_path(id: &str) -> io::Result<std::path::PathBuf> {
    if id.len() != 46 || !id.starts_with('r') || !id[1..].bytes().all(|c| c.is_ascii_hexdigit()) {
        return Err(io::ErrorKind::InvalidInput.into());
    }
    Ok(storage::directory("un-music")?
        .join("records")
        .join(format!("{id}.score")))
}
fn header(id: &str, value: &str) -> io::Result<Record> {
    let (title, bars) = value.split_once('\t').ok_or(io::ErrorKind::InvalidInput)?;
    let bars = bars
        .parse::<u32>()
        .map_err(|_| io::ErrorKind::InvalidInput)?;
    if title.trim().is_empty()
        || title.chars().count() > 80
        || title.chars().any(char::is_control)
        || bars == 0
    {
        return Err(io::ErrorKind::InvalidInput.into());
    }
    Ok(Record {
        id: id.into(),
        title: title.into(),
        edition: format!("私のレコード · {bars} 小節"),
    })
}
fn catalog() -> io::Result<Vec<Record>> {
    use std::io::BufRead;
    let dir = storage::directory("un-music")?.join("records");
    let files = match fs::read_dir(dir) {
        Err(e) if e.kind() == io::ErrorKind::NotFound => return Ok(Vec::new()),
        result => result?,
    };
    let mut records = Vec::new();
    for entry in files {
        let file = entry?;
        let name = file.file_name();
        let Some(id) = name.to_str().and_then(|s| s.strip_suffix(".score")) else {
            continue;
        };
        let line = io::BufReader::new(fs::File::open(record_path(id)?)?)
            .lines()
            .next()
            .ok_or(io::ErrorKind::InvalidData)??;
        records.push(header(id, &line)?)
    }
    records.sort_by(|a, b| b.id.cmp(&a.id));
    Ok(records)
}
fn record_command(
    records: &mut Vec<Record>,
    cmd: &str,
    arg: &str,
    index: &mut usize,
) -> io::Result<String> {
    if cmd == "ALBUM" {
        return Ok(records
            .iter()
            .map(|r| format!("{}\t{}\t{}", r.id, r.title, r.edition))
            .collect::<Vec<_>>()
            .join("\n"));
    }
    if cmd == "PRESS" {
        let (id, rest) = arg.split_once('\t').ok_or(io::ErrorKind::InvalidInput)?;
        let (meta, data) = rest.rsplit_once('\t').ok_or(io::ErrorKind::InvalidInput)?;
        let record = header(id, meta)?;
        let file = record_path(id)?;
        if file.try_exists()? {
            return Err(io::ErrorKind::AlreadyExists.into());
        }
        if data.len() > 4 * 1024 * 1024 || !data.starts_with('{') || !data.ends_with('}') {
            return Err(io::ErrorKind::InvalidData.into());
        }
        storage::replace(&file, &format!("{meta}\n{data}"))?;
        if *index >= TRACKS.len() {
            *index += 1;
        }
        records.insert(0, record);
        return Ok("OK".into());
    }
    let file = record_path(arg)?;
    if cmd == "DISC" {
        let text = fs::read_to_string(file)?;
        return Ok(text
            .split_once('\n')
            .ok_or(io::ErrorKind::InvalidData)?
            .1
            .to_owned());
    }
    let i = records
        .iter()
        .position(|r| r.id == arg)
        .ok_or(io::ErrorKind::NotFound)?;
    if *index == TRACKS.len() + i {
        return Err(io::Error::other(
            "別のレコードを選んでから削除してください。",
        ));
    }
    fs::remove_file(&file)?;
    records.remove(i);
    if *index > TRACKS.len() + i {
        *index -= 1
    }
    fs::File::open(file.parent().unwrap())?.sync_all()?;
    Ok("OK".into())
}
fn track(records: &[Record], index: usize) -> (&str, &str, &str) {
    if let Some(t) = TRACKS.get(index) {
        return *t;
    }
    let r = &records[index - TRACKS.len()];
    (&r.id, &r.title, &r.edition)
}
fn key(records: &[Record], index: usize) -> String {
    if index < TRACKS.len() {
        index.to_string()
    } else {
        track(records, index).0.into()
    }
}
fn find(records: &[Record], id: &str) -> Option<usize> {
    TRACKS.iter().position(|t| t.0 == id).or_else(|| {
        records
            .iter()
            .position(|r| r.id == id)
            .map(|i| TRACKS.len() + i)
    })
}
fn album_page(records: &[Record]) -> String {
    let mut page = render("");
    page.truncate(page.len() - "</section>".len());
    for r in records {
        let title = r
            .title
            .replace('&', "&amp;")
            .replace('<', "&lt;")
            .replace('>', "&gt;");
        page.push_str(&format!(r##"<a class="row song personal" data-track="{}" href="#/music/"><strong>{title}</strong><span>{}</span><b>▶</b></a>"##,r.id,r.edition));
    }
    page + "</section>"
}
struct Playback {
    index: usize,
    millis: u64,
    level: u8,
}

impl Playback {
    fn parse(line: &str, records: &[Record]) -> io::Result<Self> {
        let invalid = || io::Error::new(io::ErrorKind::InvalidData, "invalid playback state");
        let mut fields = line.trim_end_matches('\n').split('\t');
        let id = fields.next().ok_or_else(invalid)?;
        let index = find(records, id).ok_or_else(invalid)?;
        let millis = fields
            .next()
            .and_then(|s| s.parse::<u64>().ok())
            .filter(|&n| n <= 86_400_000)
            .ok_or_else(invalid)?;
        let level = fields
            .next()
            .and_then(|s| s.parse::<u8>().ok())
            .filter(|&v| v <= 100)
            .ok_or_else(invalid)?;
        if fields.next().is_some() {
            return Err(invalid());
        }
        Ok(Self {
            index,
            millis,
            level,
        })
    }
    fn save(&self, records: &[Record]) -> io::Result<()> {
        let file = storage::directory("un-music")?.join("playback.tsv");
        storage::replace(
            &file,
            &format!(
                "{}\t{}\t{}",
                track(records, self.index).0,
                self.millis,
                self.level
            ),
        )
    }
    fn load(records: &[Record]) -> io::Result<Option<Self>> {
        let file = storage::directory("un-music")?.join("playback.tsv");
        match fs::read_to_string(file) {
            Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(None),
            result => Self::parse(&result?, records).map(Some),
        }
    }
}

fn render(_: &str) -> String {
    if cfg!(catalogue_only) {
        return r#"<div class="cover"><small>USAGI.NETWORK　/　音盤室</small><h1>Music</h1><p>Dr.USAGI　 ·　音盤目録</p></div><section></section>"#.into();
    }
    let mut page = format!(
        r#"<div class="cover"><small>USAGI.NETWORK　/　音楽</small><h1>Music</h1><p>Dr.USAGI　 ·　全 {} 曲</p></div><section>"#,
        TRACKS.len()
    );
    for (i, &(id, title, edition)) in TRACKS.iter().enumerate() {
        if cfg!(streaming) {
            let slug = match id {
                "hotaru" => "hotaru-no-hikari-unjk2026-vocal",
                "nanakusa" => "chun-noqi-cao-bachppycore-edition-1",
                "horizon-of-recognition" => id,
                _ => panic!("Missing SoundCloud edition"),
            };
            page.push_str(&format!(r#"<a class="row song" data-track="{i}" data-disc="{id}" href="https://soundcloud.com/usagi-network/{slug}"><time>0{}</time><strong>{title}</strong><span>{edition}</span><b>▶</b></a>"#,i+1));
            continue;
        }
        page.push_str(&format!(r#"<a class="row song" data-track="{i}" href="/audio/{id}.{ext}"><time>0{}</time><strong>{title}</strong><span>{edition}</span><b>▶</b></a>"#,i+1,ext=if cfg!(lossless) { "flac" } else { "mp3" }));
    }
    page + "</section>"
}
fn main() {
    if common::export(&["/music/".into()], render) {
        return;
    }
    let rx = UnixDatagram::bind(common::SOCKET).unwrap();
    let mut records = catalog();
    let mut index = 0;
    let mut play = false;
    common::serve(|cmd, arg| {
        let records = match &mut records {
            Ok(list) => list,
            Err(e) => return format!("ERROR {e}"),
        };
        let count = TRACKS.len() + records.len();
        match cmd {
            "PRESS" | "ALBUM" | "DISC" | "DROP" => {
                return record_command(records, cmd, arg, &mut index)
                    .unwrap_or_else(|e| format!("ERROR {e}"))
            }
            "CHECKPOINT" => {
                return match Playback::parse(arg, records).and_then(|state| state.save(records)) {
                    Ok(()) => "OK".into(),
                    Err(e) => format!("ERROR {e}"),
                }
            }
            "RESTORE" => {
                play = false;
                return match Playback::load(records) {
                    Ok(Some(saved)) => {
                        // Keep the full edition's bookmark on disk, without cueing absent audio.
                        if cfg!(catalogue_only) && saved.index < TRACKS.len() {
                            return String::new();
                        }
                        index = saved.index;
                        let (id, title, edition) = track(records, index);
                        let index = key(records, index);
                        format!(
                            "{index}\t{id}\t{title}\t{edition}\t{}\t{}",
                            saved.millis, saved.level
                        )
                    }
                    Ok(None) => String::new(),
                    Err(e) => format!("ERROR {e}"),
                };
            }
            "OPEN" => return album_page(records),
            "READING" => {
                let mut buf = [0; 1024];
                let n = rx.recv(&mut buf).unwrap();
                return String::from_utf8(buf[..n].to_vec()).unwrap();
            }
            "SELECT" | "CUE" => {
                let Some(n) = arg
                    .parse::<usize>()
                    .ok()
                    .filter(|&i| i < TRACKS.len())
                    .or_else(|| find(records, arg))
                else {
                    return "ERROR unknown record".into();
                };
                index = n;
                play = cmd == "SELECT";
            }
            "NEXT" | "ENDED" | "PREV" => {
                // Preserve stable IDs while restricting the playback queue to available discs.
                let first = if cfg!(catalogue_only) { TRACKS.len() } else { 0 };
                if first == count {
                    return "ERROR no playable records".into();
                }
                index = if cmd == "PREV" {
                    if index <= first { count - 1 } else { index - 1 }
                } else if index < first || index + 1 >= count {
                    first
                } else {
                    index + 1
                };
                play = true;
            }
            "TOGGLE" => play = !play,
            "PAUSE" => play = false,
            "STATE" => (),
            _ => panic!("unknown command"),
        }
        if cfg!(catalogue_only) && index < TRACKS.len() {
            return "ERROR recording unavailable".into();
        }
        let (id, title, edition) = track(records, index);
        let index = key(records, index);
        format!("{index}\t{id}\t{title}\t{edition}\t{play}")
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reject_unknown_tracks_and_bad_values() {
        let id = TRACKS[0].0;
        for arg in ["-1\t0", "30\t101", "30\t-1", "NaN\t10", "1\t3\textra"] {
            assert!(Playback::parse(&format!("{id}\t{arg}"), &[]).is_err());
        }
        assert!(Playback::parse("missing\t1234\t10", &[]).is_err());
        let paused = Playback::parse(&format!("{id}\t72000\t0"), &[]).unwrap();
        assert_eq!((paused.index, paused.millis, paused.level), (0, 72000, 0));
    }
}
