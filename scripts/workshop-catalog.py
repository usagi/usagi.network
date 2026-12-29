"""Run manually with Python 3.11 and gh. Review the diff before building."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tomllib

out = Path(__file__).resolve().parents[1] / "experiments/un-linux/inputs/unpm"
approved = {"un-storage": "un-storage", "un-packagemanager": "un-packagemanager", "un-agent-link": "un-agent-link"}

def api(path):
    return json.loads(subprocess.check_output(["gh", "api", path]))

def require(ok, message):
    if not ok:
        raise ValueError(message)

result = api("search/repositories?q=user:usagi+topic:unpm+is:public+fork:false+archived:false&per_page=100")
require(not result["incomplete_results"] and len(result["items"]) == result["total_count"], "Incomplete search")
catalog, files = {}, {}
for item in sorted(result["items"], key=lambda x: x["name"]):
    name = item["name"]
    if name not in approved:
        print("Pending editorial review:", name)
        continue
    repo = "repos/usagi/" + name
    meta = api(repo)
    require(meta["owner"]["id"] == 115972 and meta["full_name"] == "usagi/"+name
            and not (meta["private"] or meta["fork"] or meta["archived"]) and "unpm" in meta["topics"], name)
    sha = api(repo + "/commits/" + meta["default_branch"])["sha"]
    def raw(path):
        require(re.fullmatch(r"[A-Za-z0-9_./-]+", path) and ".." not in path and not path.startswith("/"), path)
        return subprocess.check_output(["curl.exe","-fsS","https://raw.githubusercontent.com/usagi/"+name+"/"+sha+"/"+path])
    doc = tomllib.loads(raw("unpm-catalog.toml").decode())
    require(doc["schema"] in (2, 3) and doc["id"] == approved[name], doc["id"])
    release = api(repo+"/releases/latest")
    version = release["tag_name"]
    require(re.fullmatch(r"v?\d+\.\d+\.\d+", version) and not release["prerelease"] and not release["draft"], version)
    packages = {}
    for system, ext in (("windows-x86_64", ".zip"), ("linux-x86_64", ".tar.gz")):
        filename = f"{name}-{version.removeprefix('v')}-{system}{ext}"
        require(system in doc["platform"] and any(a["name"] == filename and a["state"] == "uploaded" and a["size"] for a in release["assets"]), filename)
        packages[system] = filename
    for lang in ("ja", "en"):
        require(raw(f"docs/manual.{lang}.md"), lang)
    media = {}
    for m in doc["media"]:
        if m["role"] not in ("icon", "cover") or "official-web-republish-resize" not in m["usage"]:
            continue
        blob = raw(m["path"])
        require(blob.startswith(b"\x89PNG\r\n\x1a\n") and hashlib.sha256(blob).hexdigest() == m["sha256"], m["path"])
        key = m["role"] + ("-en" if m["path"].endswith("-en.png") else "")
        require(key not in media, key)
        file = name+"-"+key+".png"
        files[file] = blob
        media[key] = dict(file=file, **{k:m[k] for k in ("path","sha256","credit","license","usage")})
    require("icon" in media, name)
    catalog[name] = dict(commit=sha, version=version, packages=packages, media=media,
                         **{k:doc[k] for k in ("id","name","summary","description","schema")})
require(catalog.keys() == approved.keys(), "Missing public product")
out.mkdir(exist_ok=True)
for file, blob in files.items():
    (out/file).write_bytes(blob)
(out/"catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=2)+"\n", encoding="utf8")
print("Verified", list(catalog))


