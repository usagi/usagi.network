use eles::{ElesOption, Expr, SyntaxErrorKind, compile_with};

// The host supplies UTF-8 and a domain predicate over one block of up to 64 works.
// All borrowed strings are consumed synchronously, before returning to Rust.
#[link(wasm_import_module = "atelier")]
unsafe extern "C" {
    fn byte_at(i: usize) -> u8;
    fn literal(ptr: *const u8, len: usize) -> usize;
    fn matches(id: usize, block: usize) -> u64;
    fn node(ptr: *const u8, len: usize, arity: u32, masks: *const u64);
    fn error(ptr: *const u8, len: usize, offset: usize);
}

fn fail(msg: &str, offset: usize) {
    unsafe { error(msg.as_ptr(), msg.len(), offset) }
}

fn size(e: &Expr) -> usize {
    1 + match e {
        Expr::Not(a) => size(a),
        Expr::And(a, b) | Expr::Or(a, b) | Expr::Xor(a, b) => size(a) + size(b),
        _ => 0,
    }
}

// Postorder preserves the user's tree, including redundant terms. Do not simplify it.
// Each selectable subtree, including the root, is evaluated by the crate's own VM.
fn visit(e: &Expr, blocks: usize) {
    let (label, arity) = match e {
        Expr::Literal(s) => (s.as_str(), 0),
        Expr::Const(v) => (if *v { "true" } else { "false" }, 0),
        Expr::Not(a) => {
            visit(a, blocks);
            ("NOT", 1)
        }
        Expr::And(a, b) | Expr::Or(a, b) | Expr::Xor(a, b) => {
            visit(a, blocks);
            visit(b, blocks);
            (
                match e {
                    Expr::And(..) => "AND",
                    Expr::Or(..) => "OR",
                    _ => "XOR",
                },
                2,
            )
        }
    };
    let vm = e
        .clone()
        .map_literals(|s| unsafe { literal(s.as_ptr(), s.len()) })
        .into_vm();
    let masks: Vec<_> = (0..blocks)
        .map(|block| vm.eval_mask_u64(|id| unsafe { matches(*id, block) }))
        .collect();
    unsafe { node(label.as_ptr(), label.len(), arity, masks.as_ptr()) }
}

#[unsafe(no_mangle)]
pub extern "C" fn evaluate(len: usize, rows: usize) {
    if len > 384 {
        return fail("式を短くしてください。", 0);
    }
    let bytes = (0..len).map(|i| unsafe { byte_at(i) }).collect();
    let Ok(input) = String::from_utf8(bytes) else {
        return fail("文字を読み取れません。", 0);
    };
    match compile_with(&input, ElesOption::search_query()) {
        Ok(e) if size(&e) <= 31 => visit(&e, rows.div_ceil(64)),
        Ok(_) => fail("図にできるのは検索語と演算子を合わせて31個までです。", 0),
        Err(err) => {
            use SyntaxErrorKind::*;
            let msg = match err.kind {
                UnmatchedOpenParen => "開いた括弧を閉じてください。",
                UnmatchedCloseParen => "閉じ括弧に対応する開き括弧がありません。",
                UnterminatedQuote => "引用符を閉じてください。",
                MissingOperand => "条件が足りません。検索語を加えてください。",
                _ => "検索語と演算子の並びを確認してください。",
            };
            fail(msg, err.span.start)
        }
    }
}
