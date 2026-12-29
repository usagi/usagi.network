//! Workshop catalogue. Same ELF for the build and for live lookups in the guest.
use std::io::{self, BufRead, Write};
include!("../.build/workshop.rs");

fn find(query: &str) -> String {
    let query = query.to_lowercase();
    PRODUCTS
        .iter()
        .filter(|p| query.split_whitespace().all(|word| p.1.contains(word)))
        .map(|p| p.0)
        .collect::<Vec<_>>()
        .join(" ")
}
fn document(path: &str) -> Option<String> {
    if let Some((_, html)) = EXHIBITS.iter().find(|row| row.0 == path) {
        return Some(html.to_string());
    }
    let &(_, portal, lane) = FRAMES.iter().find(|r| r.0 == path)?;
    let listing = path == "/software/";
    let mut index = String::new();
    let mut plates = String::new();
    for &(slug, _, entry, summary, detail) in PRODUCTS {
        let url = if slug == "un-virtual-avatar-connect" { "/software/un-connect/".to_owned() } else { format!("/software/{slug}/") };
        let target = if EXHIBITS.iter().any(|r| r.0 == url)
            || FRAMES.iter().any(|r| r.0 == url && !r.1.is_empty())
        {
            url.clone()
        } else if detail.is_empty() {
            format!("/software/#{slug}")
        } else if listing {
            format!("#{slug}")
        } else {
            url.clone()
        };
        index.push_str(&format!(
            "<a class=\"tool\" href=\"{target}\" data-tool=\"{slug}\">{entry}</a>"
        ));
        if listing {
            plates.push_str(summary)
        } else if path == url {
            plates.push_str(detail)
        }
    }
    if plates.is_empty() {
        return None;
    }
    let heading = if listing {
        "<h1>Software</h1>"
    } else {
        "<a href=\"/software/\">Software</a>"
    };
    let intro = if portal.is_empty() {
        format!(
            r#"<div class="benchHero"><div><span>USAGI.NETWORK　 /　 製作工房</span>{heading}<p>配信とゲームのアプリ、創作と設計の道具。</p></div><canvas aria-hidden="true"></canvas></div>
    "#
        )
    } else {
        String::new()
    };
    Some(format!(
        r#"{portal}<div class="atelier" id="details">{lane}{intro}{DEPARTMENTS}<div class="bench"><aside><div class="serial">製品索引 <small>01 ─ {:02}</small></div>
    <label class="lookup" hidden>⌕ <input type="search" maxlength="80" placeholder="用途・技術から探す" aria-label="製品を検索"></label>
    <output role="status"></output><div class="tools">{index}</div></aside>
    <div class="plates">{plates}</div></div><a class="useKey" href="/colophon/#programs">ソフトウェアの利用について　→</a></div>"#,
        PRODUCTS.len()
    ))
}
fn main() {
    let args = std::env::args().collect::<Vec<_>>();
    match args.get(1).map(String::as_str) {
        Some("--routes") => {
            println!("/software/");
            for p in PRODUCTS.iter().filter(|p| !p.4.is_empty()) {
                println!("/software/{}/", p.0)
            }
            for p in EXHIBITS {
                println!("{}", p.0)
            }
        }
        Some("--document") => print!("{}", document(&args[2]).expect("unknown route")),
        Some("--find") => println!("{}", find(&args[2])),
        None => {
            let mut out = io::stdout().lock();
            for line in io::stdin().lock().lines().map_while(Result::ok) {
                let (cmd, arg) = line.split_once('\t').unwrap_or((&line, ""));
                let reply = match cmd {
                    "PID" => std::process::id().to_string(),
                    "FIND" => find(arg),
                    "OPEN" => document(arg).unwrap_or_else(|| "ERROR unknown room".into()),
                    _ => "ERROR unknown command".into(),
                };
                write!(out, "{reply}\0").unwrap();
                out.flush().unwrap();
            }
        }
        _ => std::process::exit(2),
    }
}
