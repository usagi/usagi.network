use std::io::{self, BufRead, Write};

pub const SOCKET: &str = "/tmp/reading.sock";

// Static export and interactive use share the route renderer.
pub fn export(routes: &[String], render: fn(&str) -> String) -> bool {
    match std::env::args().nth(1).as_deref() {
        Some("--routes") => println!("{}", routes.join("\n")),
        Some("--document") => {
            let route = std::env::args().nth(2).unwrap();
            assert!(routes.contains(&route));
            print!("{}", render(&route));
        }
        None => return false,
        _ => panic!("invalid arguments"),
    }
    true
}

pub fn serve(mut handle: impl FnMut(&str, &str) -> String) {
    let mut out = io::stdout().lock();
    for line in io::stdin().lock().lines() {
        let line = line.unwrap();
        let body = match line.split_once('\t') {
            Some(("PID", _)) => std::process::id().to_string(),
            Some((command, arg)) => handle(command, arg),
            None => panic!("invalid request"),
        };
        write!(out, "{}\0", body).unwrap();
        out.flush().unwrap();
    }
}
