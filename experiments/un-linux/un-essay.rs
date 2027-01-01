mod bookmarks;
mod common;
mod storage;
mod volumes;
use std::os::unix::net::UnixDatagram;
include!(".build/essays.rs");

fn render(path: &str) -> String {
    if path == "/essay/" {
        let mut page = format!(
            r#"<div class="cover"><small>USAGI.NETWORK　/　随筆</small><h1>Essay</h1><p>Usagi　 ·　全 {} 篇</p></div><section>"#,
            ESSAYS.len()
        );
        for &(url, title, date, minutes, _, _) in ESSAYS {
            page.push_str(&format!(r#"<a class="row" href="{url}"><time>{date}</time><strong>{title}</strong><span>{minutes} 分</span><b>↗</b></a>"#));
        }
        page + "</section>"
    } else {
        let index = ESSAYS.iter().position(|e| e.0 == path).unwrap();
        let (_, title, date, minutes, subtitle, html) = ESSAYS[index];
        let adjacent = if ESSAYS.len() > 1 {
            let (next, name, ..) = ESSAYS[(index + 1) % ESSAYS.len()];
            format!(r#"<a href="{next}"><span>もう一篇　→</span>{name}</a>"#)
        } else {
            String::new()
        };
        let jacket = if path == "/essay/results-demand-choices/" {
            r#"<img class="teaFront" src="/essay/results-demand-choices/cover.png" alt="" width="1200" height="630" style="max-width:100%;height:auto">"#
        } else { "" };
        format!(
            r#"<article><a href="/essay/">← 随筆一覧</a>{jacket}<h1>{title}</h1><p>{subtitle}</p><small>Usagi　 /　 {date}　 ·　 {minutes} 分</small><div class="text">{html}</div><nav class="endpaper" aria-label="読後の案内"><a href="/essay/">← 書棚へ</a>{adjacent}</nav></article>"#
        )
    }
}
fn main() {
    let mut routes = vec!["/essay/".to_owned()];
    routes.extend(ESSAYS.iter().map(|e| e.0.to_owned()));
    if common::export(&routes, render) {
        return;
    }
    let tx = UnixDatagram::unbound().unwrap();
    common::serve(|cmd, path| {
        if cmd != "OPEN" {
            return match cmd {
                "BIND" => volumes::bind(path),
                "UNBIND" => volumes::remove(path),
                _ => bookmarks::handle(cmd, path),
            }
            .unwrap_or_else(|e| format!("ERROR {e}"));
        }
        let (title, html) = if path.starts_with("/essay/private-") {
            match volumes::read(path) {
                Ok(v) => v,
                Err(_) => return "ERROR この本は書棚にありません。".into(),
            }
        } else {
            if !routes.iter().any(|p| p == path) {
                return "ERROR unknown essay".into();
            }
            let mut html = render(path);
            if path == "/essay/" {
                match volumes::shelf() {
                    Ok(rows) => html.push_str(&rows),
                    Err(e) => return format!("ERROR {e}"),
                }
            }
            (
                ESSAYS
                    .iter()
                    .find(|e| e.0 == path)
                    .map_or("随筆一覧", |e| e.1)
                    .to_owned(),
                html,
            )
        };
        if let Err(e) = tx.send_to(title.as_bytes(), common::SOCKET) {
            if e.kind() != std::io::ErrorKind::NotFound {
                eprintln!("un-music: {e}");
            }
        }
        html
    });
}
