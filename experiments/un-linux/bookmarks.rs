use crate::storage;
use std::{
    fs,
    io::{self, ErrorKind},
    path::{Path, PathBuf},
};

fn invalid() -> io::Error {
    io::Error::new(ErrorKind::InvalidData, "invalid bookmark")
}

fn file(dir: &Path, route: &str) -> io::Result<PathBuf> {
    if !super::ESSAYS.iter().any(|e| e.0 == route) && !crate::volumes::exists(route) {
        return Err(invalid());
    }
    let slug = route
        .strip_prefix("/essay/")
        .and_then(|p| p.strip_suffix('/'))
        .ok_or_else(invalid)?;
    if slug.is_empty() || !slug.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'-') {
        return Err(invalid());
    }
    Ok(dir.join(format!("{slug}.tsv")))
}

struct Mark(u32, f64, bool);
impl Mark {
    fn parse(text: &str) -> io::Result<Self> {
        let mut fields = text.trim_end_matches('\n').split('\t');
        let index = fields
            .next()
            .and_then(|f| f.parse().ok())
            .ok_or_else(invalid)?;
        let offset = fields
            .next()
            .and_then(|f| f.parse::<f64>().ok())
            .filter(|x| x.abs() <= 1.)
            .ok_or_else(invalid)?;
        let start = fields
            .next()
            .and_then(|f| f.parse().ok())
            .ok_or_else(invalid)?;
        if fields.next().is_some() {
            return Err(invalid());
        }
        Ok(Self(index, offset, start))
    }
}

pub fn handle(cmd: &str, arg: &str) -> io::Result<String> {
    let dir = storage::directory("un-essay/bookmarks")?;
    match cmd {
        "MARKS" => {
            let mut rows = Vec::new();
            let own = crate::volumes::routes()?;
            for route in super::ESSAYS
                .iter()
                .map(|e| e.0)
                .chain(own.iter().map(String::as_str))
            {
                let text = match fs::read_to_string(file(&dir, route)?) {
                    Err(e) if e.kind() == ErrorKind::NotFound => continue,
                    other => other?,
                };
                if text.trim_end() == "-" {
                    continue;
                }
                let Mark(index, offset, start) = Mark::parse(&text)?;
                rows.push(format!(
                    r#""{route}":{{"index":{index},"offset":{offset},"start":{start}}}"#
                ));
            }
            return Ok(format!("{{{}}}", rows.join(",")));
        }
        "MARK" | "IMPORT" => {
            let (route, value) = arg.split_once('\t').ok_or_else(invalid)?;
            let path = file(&dir, route)?;
            if cmd == "IMPORT" && path.try_exists()? {
                return Ok("EXISTS".into());
            }
            let Mark(index, offset, start) = Mark::parse(value)?;
            storage::replace(&path, &format!("{index}\t{offset}\t{start}"))?;
        }
        // Prevent migration from resurrecting a removed mark.
        "UNMARK" => storage::replace(&file(&dir, arg)?, "-")?,
        _ => return Err(invalid()),
    }
    Ok("OK".into())
}
