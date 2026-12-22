//! Private editions live only in un-essay's home. No guest paths or HTML are accepted.
use crate::storage;
use std::{
    fs,
    io::{self, BufRead, ErrorKind},
    path::PathBuf,
};

fn invalid() -> io::Error {
    io::Error::new(ErrorKind::InvalidData, "原稿の形式を確認してください")
}
fn dir() -> io::Result<PathBuf> {
    storage::directory("un-essay/volumes")
}
fn valid(id: &str) -> bool {
    id.len() == 45
        && id.bytes().take(13).all(|b| b.is_ascii_digit())
        && id.bytes().all(|b| b.is_ascii_hexdigit())
}
fn route(id: &str) -> String {
    format!("/essay/private-{id}/")
}
fn file(path: &str) -> io::Result<PathBuf> {
    let id = path
        .strip_prefix("/essay/private-")
        .and_then(|s| s.strip_suffix('/'))
        .filter(|s| valid(s))
        .ok_or_else(invalid)?;
    Ok(dir()?.join(format!("{id}.txt")))
}
pub fn exists(path: &str) -> bool {
    file(path).is_ok_and(|p| p.is_file())
}
pub fn routes() -> io::Result<Vec<String>> {
    let entries = match fs::read_dir(dir()?) {
        Ok(e) => e,
        Err(e) if e.kind() == ErrorKind::NotFound => return Ok(vec![]),
        Err(e) => return Err(e),
    };
    let mut result = vec![];
    for entry in entries {
        let entry = entry?;
        let name = entry.file_name();
        if let Some(id) = name
            .to_str()
            .and_then(|s| s.strip_suffix(".txt"))
            .filter(|s| valid(s))
        {
            result.push(route(id))
        }
    }
    result.sort_unstable_by(|a, b| b.cmp(a));
    Ok(result)
}
pub fn bind(arg: &str) -> io::Result<String> {
    let mut fields = arg.splitn(4, '\t');
    let id = fields.next().filter(|s| valid(s)).ok_or_else(invalid)?;
    let date = fields
        .next()
        .filter(|s| s.len() == 10 && s.bytes().all(|b| b.is_ascii_digit() || b == b'-'))
        .ok_or_else(invalid)?;
    let title = fields
        .next()
        .filter(|s| {
            !s.trim().is_empty() && s.chars().count() <= 64 && !s.chars().any(char::is_control)
        })
        .ok_or_else(invalid)?;
    let body = fields.next().ok_or_else(invalid)?.replace('\u{1e}', "\n");
    if body.trim().is_empty()
        || body.len() > 262144
        || body
            .chars()
            .any(|c| c.is_control() && !matches!(c, '\n' | '\t'))
    {
        return Err(invalid());
    }
    let path = route(id);
    let target = file(&path)?;
    let text = format!(
        "{title}\n{date}\n{}\n{body}",
        body.chars().count().div_ceil(500)
    );
    if target.try_exists()? {
        if fs::read_to_string(&target)? != format!("{text}\n") {
            return Err(io::Error::from(ErrorKind::AlreadyExists));
        }
    } else {
        storage::replace(&target, &text)?;
    }
    Ok(path)
}
pub fn remove(path: &str) -> io::Result<String> {
    let target = file(path)?;
    if target.try_exists()? {
        crate::bookmarks::handle("UNMARK", path)?;
        fs::remove_file(target)?;
    }
    Ok("OK".into())
}
fn escape(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
}
pub fn shelf() -> io::Result<String> {
    let paths = routes()?;
    if paths.is_empty() {
        return Ok(String::new());
    }
    let mut html = format!(
        r#"<h2 id="my-books">私の本　<small>{} 冊</small></h2><section aria-labelledby="my-books">"#,
        paths.len()
    );
    for path in paths {
        let mut lines = io::BufReader::new(fs::File::open(file(&path)?)?).lines();
        let mut field = || lines.next().ok_or_else(invalid)?.map(|s| escape(&s));
        let (title, date, minutes) = (field()?, field()?, field()?);
        html.push_str(&format!(r#"<a class="row private" href="{path}"><time>{date}</time><strong>{title}</strong><span>{minutes} 分</span><b>↗</b></a>"#));
    }
    Ok(html + "</section>")
}
pub fn read(path: &str) -> io::Result<(String, String)> {
    let text = fs::read_to_string(file(path)?)?;
    let mut lines = text.lines();
    let title = lines.next().ok_or_else(invalid)?;
    let date = escape(lines.next().ok_or_else(invalid)?);
    let minutes = escape(lines.next().ok_or_else(invalid)?);
    let mut html = format!(
        r#"<article class="private"><a href="/essay/#my-books">← 私の本へ</a><h1>{}</h1><p></p><small>私家版　 /　 {date}　 ·　 {minutes} 分</small><div class="text">"#,
        escape(title)
    );
    let mut paragraph = false;
    for line in lines {
        let heading = line.strip_prefix("## ");
        if heading.is_some() || line.trim().is_empty() {
            if paragraph {
                html.push_str("</p>");
                paragraph = false
            }
            if let Some(h) = heading {
                html.push_str(&format!("<h2>{}</h2>", escape(h)))
            }
        } else {
            html.push_str(if paragraph { "\n" } else { "<p>" });
            html.push_str(&escape(line));
            paragraph = true;
        }
    }
    if paragraph {
        html.push_str("</p>")
    }
    html.push_str(r#"</div><a href="/essay/#my-books">← 私の本へ</a></article>"#);
    Ok((title.into(), html))
}
