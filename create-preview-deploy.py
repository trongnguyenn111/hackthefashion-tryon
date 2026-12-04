import json, subprocess, sys

refs = json.load(open("/tmp/htf-vercel-file-refs.json"))
body = {
    "name": "hackthefashion-tryon",
    # NO "project" field: new project. NO "target" field: omitting it makes
    # Vercel create a PREVIEW deployment. Never set "production" here.
    "projectSettings": {"framework": "nextjs", "buildCommand": "next build"},
    "files": refs,
}
args = {"requestBody": body, "teamId": "team_YGusuKJqeSf8PPyqqexzcYKd"}
r = subprocess.run(["/opt/hatch/bin/vercel", "call-tool", "--name", "create_deployment",
                    "--arguments-json", json.dumps(args)],
                   capture_output=True, text=True, timeout=180)
print("rc:", r.returncode)
print(r.stdout[:6000])
print(r.stderr[:2000], file=sys.stderr)
