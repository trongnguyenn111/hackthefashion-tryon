#!/usr/bin/env python3
"""Upload hackthefashion-tryon source files to Vercel via the connector, one file at a time.

Adapted from ~/workspace/upload-meitu.py (same pattern, new project).
Excludes: package-lock.json, node_modules, .next, .git, .env.local, binaries.
Writes refs JSON [{file, sha, size}] to /tmp/htf-vercel-file-refs.json.
"""
import base64
import hashlib
import json
import os
import subprocess
import sys

PROJECT = os.path.expanduser("~/workspace/hackthefashion-tryon")
TEAM_ID = "team_YGusuKJqeSf8PPyqqexzcYKd"
VERCEL_BIN = "/opt/hatch/bin/vercel"

ROOT_CONFIGS = [
    ".gitignore",
    "eslint.config.mjs",
    "next-env.d.ts",
    "next.config.ts",
    "package.json",
    "tsconfig.json",
    ".env.example",
    "README.md",
    "LICENSE",
]

SOURCE_DIRS = ["app", "components", "lib"]
PUBLIC_FILES = ["public/file.svg", "public/globe.svg", "public/next.svg", "public/vercel.svg", "public/window.svg"]


def file_list():
    files = []
    for d in SOURCE_DIRS:
        for root, _dirs, names in os.walk(os.path.join(PROJECT, d)):
            for n in names:
                files.append(os.path.relpath(os.path.join(root, n), PROJECT))
    files.extend(ROOT_CONFIGS)
    files.extend(PUBLIC_FILES)
    return sorted(files)


def upload(rel):
    path = os.path.join(PROJECT, rel)
    with open(path, "rb") as fh:
        raw = fh.read()
    sha = hashlib.sha1(raw).hexdigest()
    args = {
        "requestBody": base64.b64encode(raw).decode("ascii"),
        "contentLength": len(raw),
        "xVercelDigest": sha,
        "teamId": TEAM_ID,
    }
    cmd = [VERCEL_BIN, "call-tool", "--name", "upload_file",
           "--arguments-json", json.dumps(args)]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if r.returncode != 0:
        raise RuntimeError(f"upload {rel} failed rc={r.returncode}: {r.stdout[:500]} {r.stderr[:500]}")
    return {"file": rel, "sha": sha, "size": len(raw)}


def main():
    out = "/tmp/htf-vercel-file-refs.json"
    files = file_list()
    print(f"{len(files)} files to upload", flush=True)
    refs = []
    for i, rel in enumerate(files, 1):
        ref = upload(rel)
        refs.append(ref)
        print(f"[{i}/{len(files)}] {rel} sha={ref['sha'][:8]} size={ref['size']}", flush=True)
    with open(out, "w") as fh:
        json.dump(refs, fh, indent=1)
    print(f"refs written to {out}", flush=True)


if __name__ == "__main__":
    main()
