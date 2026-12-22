//! Static rooms and the projectionist's local index.
use std::io::{self, BufRead, Write};
include!("../.build/archive.rs");

fn document(path: &str) -> String {
    let (_, title, room, intro, body) = ROOMS
        .iter()
        .find(|row| row.0 == path)
        .expect("unknown room");
    let kind = path.trim_matches('/');
    let mut nav = String::new();
    for &(href, label, name, ..) in ROOMS {
        let mark = if href == path {
            " aria-current=\"page\""
        } else {
            ""
        };
        nav.push_str(&format!("<a href=\"{href}\"{mark}>{label}<small>{name}</small></a>"))
    }
    format!(
        r#"<div class="wing {kind}"><div class="crossing" role="navigation" aria-label="作品とプロフィール">{nav}</div>
    <div class="vista"><div><small>USAGI.NETWORK　 /　{room}</small><h1>{title}</h1><p>{intro}</p></div></div>
    <div class="collection">{body}</div></div>"#
    )
}
fn find(words: &str) -> String {
    let query = words.to_lowercase();
    let fields: Vec<_> = query.split_whitespace().collect();
    FILMS
        .iter()
        .filter(|p| fields.iter().all(|q| p.1.contains(q)))
        .map(|p| p.0)
        .collect::<Vec<_>>()
        .join(" ")
}
fn main() {
    let args: Vec<_> = std::env::args().collect();
    match args.get(1).map(String::as_str) {
        Some("--routes") => {
            for row in ROOMS {
                println!("{}", row.0)
            }
        }
        Some("--document") => print!("{}", document(&args[2])),
        Some("--find") => println!("{}", find(&args[2])),
        None => {
            let mut out = io::stdout().lock();
            for line in io::stdin().lock().lines().map_while(Result::ok) {
                let (cmd, arg) = line.split_once('\t').unwrap_or((&line, ""));
                let result = match cmd {
                    "PID" => std::process::id().to_string(),
                    "FIND" => find(arg),
                    _ => "ERROR unknown command".into(),
                };
                write!(out, "{result}\0").unwrap();
                out.flush().unwrap()
            }
        }
        _ => std::process::exit(2),
    }
}
