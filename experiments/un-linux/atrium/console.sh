#!/bin/sh
# Boot only in the disposable terminal kernel. No host mounts or shared home.
set -eu
reader=$1
hostname atrium
mkdir -p /home /usr/local/bin /usr/local/lib/atrium /srv
adduser -D -u 1000 -s /bin/sh "$reader"
home=/home/$reader
mkdir -p "$home"/desk/outbox "$home"/desk/inbox "$home"/bin "$home"/.atrium
cat > "$home/README" <<'EOF'
ATRIUM  /  閲覧室 02
F2 で席を残したまま書庫へ。保存対象はホームのみ。
机の目録は desk/index にあります。
EOF
cat > "$home/desk/index" <<'EOF'
01  星の手稿
02  音盤目録
03  随筆集
04  校正室      outbox に原稿を置くこと。返送先は inbox。
EOF
cat > /etc/os-release <<'EOF'
NAME="UN/Linux"
ID=unlinux
VARIANT="Atrium"
EOF
cat > /etc/profile <<'PROFILE'
export PATH="$HOME/bin:/usr/local/bin:/bin:/usr/bin"
export TERM=xterm-256color LANG=C.UTF-8
export HISTFILE=/dev/null
umask 077
cd "$HOME" || exit 1
alias ll='ls -l'
alias la='ls -la'
alias logout='exit'
printf 'UN/Linux %s  ·  %s\ntty2  ·  %s\n' "$(uname -r)" "$(uname -m)" "$(tty)"
busybox | head -n 1 | cut -d ' ' -f 1-2
printf 'shelf  書庫内便覧    F2  書庫へ\n\n'
if [ -e /run/tty-persistent ]; then
  printf 'ホームは自動保存。/tmp は一時領域。\n'
else
  printf '一時利用中。ログアウトでファイルが消えます。\n'
fi
if [ -f "$HOME/desk/star" ]; then printf '\033]777;atrium:star:on\007'; fi
# Watch only files deliberately handed to the proofreader. Never parse shell input.
inotifyd /usr/local/lib/atrium/proof "$HOME/desk/outbox:wy" 3>&1 </dev/null >/dev/null 2>&1 &
# Prompt expansion runs in a subshell. Keep a count only, never a command log.
_atrium() {
  local n=0 d="$HOME/.atrium"
  [ -d "$d" ] || { printf '\033]777;atrium:sync\007' >&2; return 0; }
  if [ ! -e "$d/sent" ]; then
    if [ -f "$d/count" ]; then read -r n < "$d/count"; fi
    case "$n" in ''|*[!0-9]*) n=0;; esac
    echo "$((n+1))" > "$d/count"
    if [ "$n" -ge 6 ]; then
      : > "$d/sent"
      if (set -C; printf '貸出票  /  tty2\n貸出元  %s\n貸出先  書庫（tty1）\n書名    『こちらを開いた人』\n\n「一度だけ、こちらからも読んでみていいですか」\n返却請求  recall\n' "$USER" > "$HOME/desk/loan") 2>/dev/null; then
        printf '\033[33mYou have new mail in ~/desk/loan\033[0m\n' >&2
      fi
    fi
  fi
  if [ -f "$HOME/desk/star" ]; then
    if [ ! -f "$d/lit" ]; then
      : > "$d/lit"
      printf '\033]777;atrium:star:on\007\033[33mtty1: 机上に一つ、お返ししました。 F2\033[0m\n' >&2
    fi
  elif [ -f "$d/lit" ]; then
    rm -f "$d/lit"
    printf '\033]777;atrium:star:off\007' >&2
  fi
  printf '\033]777;atrium:sync\007' >&2
}
PS1='$(_atrium)\[\033[36m\]\u@\h:\w\$\[\033[0m\] '
PROFILE

cat > /usr/local/lib/atrium/proof <<'EOF'
#!/bin/sh
# Input is data, including its filename. Refuse links, devices and large submissions.
src="$2/$3"
[ -f "$src" ] && [ ! -L "$src" ] || exit 0
[ "$(stat -c %s "$src")" -le 16384 ] || exit 0
tmp=$(mktemp "$HOME/desk/inbox/.print.XXXXXX") || exit 1
{
  printf '再校  /  %s\n著者  %s\n\n' "$3" "$USER"
  head -c 16384 "$src" | rev
  printf '\n司書赤字：裏からも読めました。どちらを表にしましょう。\n'
} > "$tmp"
dest="$HOME/desk/inbox/$3.proof"
if [ -f "$dest" ] && [ ! -L "$dest" ]; then
  n=1
  while [ -e "$dest.$n" ] || [ -L "$dest.$n" ]; do n=$((n+1)); done
  ln "$dest" "$dest.$n" || { rm -f "$tmp"; exit 1; }
fi
mv -fT "$tmp" "$dest" || exit 1
case "$3" in
  *[!a-zA-Z0-9._-]*|'') file='' ;;
  *) file="$3" ;;
esac
printf '\033]777;atrium:proof;%s\007' "$file" >&3
EOF
chmod 755 /usr/local/lib/atrium/proof

cat > /usr/local/bin/shelf <<'EOF'
#!/bin/sh
cat <<'END'
書庫内便覧   ·   端末の使い方は busybox --list
  bindbook 原稿.txt            私の本として書棚に並べる
  cat ~/desk/index             机の目録
  echo 星の裏 > ~/desk/outbox/poem
  cat ~/desk/inbox/poem.proof  校正刷り
  apt list                     本日の配本
  dig                          地下目録
  exit                         ログアウトする
END
EOF
# Only explicitly submitted UTF-8 text is offered to the browser. No shared mount.
cat > /usr/local/bin/bindbook <<'EOF'
#!/bin/sh
set -eu
if [ "$#" != 1 ]; then
  echo 'bindbook 原稿.txt   UTF-8 / 256 KiB まで'
  echo '先頭の # 書名 と、章の ## 見出し を使えます。'
  exit 1
fi
case "$1" in /*) src=$1;; *) src=./$1;; esac
[ -f "$src" ] && [ ! -L "$src" ] || { echo '原稿ファイルを指定してください。'; exit 1; }
[ -t 1 ] || { echo 'tty2 で直接実行してください。'; exit 1; }
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
head -c 262145 "$src" > "$tmp"
size=$(stat -c %s "$tmp")
[ "$size" -gt 0 ] && [ "$size" -le 262144 ] || { echo '空の原稿、または 256 KiB を超える原稿は製本できません。'; exit 1; }
printf '\033]777;atrium:book;'
base64 "$tmp" | tr -d '\n'
printf '\007'
EOF
cat > /usr/local/bin/recall <<'EOF'
#!/bin/sh
[ -f "$HOME/desk/loan" ] || { echo '貸出中の本はありません。'; exit 1; }
(set -C; printf '返却票  /  %s\n「あなたを読み終える前に、あなたに先を読まれてしまいました」\n追伸　机に星をひとつ置いてくれませんか。\n      touch ~/desk/star\n' "$USER" > "$HOME/desk/receipt") || exit 1
mv -n "$HOME/desk/loan" "$HOME/desk/loan.closed"
echo 'tty1 → tty2  返却しました。  cat ~/desk/receipt'
EOF

# The underground collection and the lending desk are local guest programs.
cat > /usr/local/bin/dig <<'EOF'
#!/bin/sh
mkdir -p "$HOME/desk/root"
cd "$HOME/desk/root" || exit 1
[ -e seed ] || (set -C; printf 'ROOT  /  根\n水を三度。  echo 水 | water\n' > seed)
echo '地下 1 階   ~/desk/root/seed'
echo '地下 2 階   まだ根が届いていません。'
EOF
cat > /usr/local/bin/water <<'EOF'
#!/bin/sh
cd "$HOME/desk/root" 2>/dev/null || { echo 'まずは dig で種を探してください。'; exit 1; }
if [ ! -t 0 ]; then read -r drop; case "$drop" in 水|water) ;; *) echo '水だけで結構です。'; exit 1;; esac; fi
if [ ! -e sprout ]; then touch sprout; echo '    .˙  土がふくらんだ。'
elif [ ! -e leaves ]; then touch leaves; echo '   \|/  双葉の間に活字が見える。'
elif [ ! -e fruit ]; then
  (set -C; printf '『地下で育てた空』  著・%s\n\n  枝の先に、地上で見た星。\n  根の先に、地上で会った私。\n\n初版一部。\n' "$USER" > fruit)
  echo '   ✦   一冊実りました。  cat ~/desk/root/fruit'
else echo '   ☂   これ以上はふやけてしまいます。'; fi
EOF
cat > /usr/local/bin/sudo <<'EOF'
#!/bin/sh
case "$1" in
 apt|pacman) exec "/usr/local/bin/$1" "$2" "$3";;
 *) echo 'sudo: あなたに与えられたのは根の閲覧権です。' >&2
    dig; exit 1;;
esac
EOF
cat > /usr/local/bin/apt <<'EOF'
#!/bin/sh
case "$1:$2" in
 install:fortune|install:cowsay|install:sl|-S:fortune|-S:cowsay|-S:sl)
  ln -s "/usr/local/lib/atrium/$2" "$HOME/bin/$2" && echo "貸出中  ~/bin/$2";;
 *) echo '書庫内配本所  /  fortune  cowsay  sl'
    echo 'apt install fortune    pacman -S cowsay';;
esac
EOF
ln -s apt /usr/local/bin/pacman
cat > /usr/local/lib/atrium/fortune <<'EOF'
#!/bin/sh
case $(( $(od -An -N1 -tu1 /dev/urandom) % 4 )) in
 0) echo '静かな書庫で、閉じた本だけが大声で夢を見ている。';;
 1) echo 'ここで拾った星は、夜が明ける前に机の上へ。';;
 2) echo '次に開く本が、あなたを選んだ一冊です。';;
 3) echo '司書は留守です。耳だけが当番です。';;
esac
EOF
cat > /usr/local/lib/atrium/cowsay <<'EOF'
#!/bin/sh
msg="$*"
if [ -z "$msg" ] && [ ! -t 0 ]; then read -r msg; fi
printf '〈 %s 〉\n   \\   (\\ (\\\n       ( -.- )\n       o(")(")\n' "$msg"
EOF
cat > /usr/local/lib/atrium/sl <<'EOF'
#!/bin/sh
printf '  o O ○\n _|__   [本]  [本]\n(____)──[__]──[__]  → 閉架書庫\n'
EOF
chmod 755 /usr/local/bin/* /usr/local/lib/atrium/*
# Populate a fresh nonpersistent skeleton before exposing any saved files.
chown -R "$reader" "$home"
if [ "$2" = persistent ]; then
  grep -q ' /data ext4 rw,' /proc/mounts
  saved=/data/tty2
  if [ ! -e "$saved" ]; then
    stage=$(mktemp -d /data/.init.XXXXXX)
    cp -a "$home/." "$stage/"
    chown "$reader:$reader" "$stage"
    chmod 700 "$stage"
    mv "$stage" "$saved"
  fi
  test -d "$saved" && test ! -L "$saved" || exit 1
  mount -o bind "$saved" "$home"
  grep -q " $home ext4 rw," /proc/mounts
  touch /run/tty-persistent
fi

