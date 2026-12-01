#!/usr/bin/env bash
# 把本地内容改动上传到服务器并重新构建。
#
# 用法（在 Git Bash / MSYS bash 里）：
#   ./publish.sh posts/我的新文章.md
#   ./publish.sh posts/ moments/
#   ./publish.sh data/albums.ts siteConfig.ts
#
# 参数是相对 XHBlogs/ 的路径；目录会递归上传（不删除服务器上多余的文件）。
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
KEY="$(cd "$ROOT/../.." && pwd)/_BlogServerPassword.pem"
HOST="root@47.117.142.143"
APP="/opt/xhblogs"
SRC="$ROOT/XHBlogs"

# Windows 原生 scp/ssh 不认 /d/... 这类 MSYS 路径，转成 D:/... 形式
win_path() { cygpath -m "$1" 2>/dev/null || printf '%s' "$1"; }

KEY_W="$(win_path "$KEY")"
SSH_OPTS=(-i "$KEY_W" -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=20)

if [ $# -eq 0 ]; then
  echo "用法: $0 <相对 XHBlogs/ 的路径...>"
  echo "例:   $0 posts/我的新文章.md"
  exit 1
fi

cd "$SRC"

for p in "$@"; do
  p="${p%/}"
  p="${p#./}"
  if [ ! -e "$p" ]; then
    echo "!! 本地不存在: $SRC/$p"
    exit 1
  fi
  if [ -d "$p" ]; then
    echo ">>> 上传目录 $p/"
    scp -r -q "${SSH_OPTS[@]}" "$p/." "$HOST:$APP/$p/"
  else
    echo ">>> 上传文件 $p"
    scp -q "${SSH_OPTS[@]}" "$p" "$HOST:$APP/$p"
  fi
done

echo ">>> 构建中（约 1 分钟）..."
if ssh "${SSH_OPTS[@]}" "$HOST" \
  "cd $APP && NODE_OPTIONS=--max-old-space-size=1024 npm run build >/tmp/build.log 2>&1 && systemctl restart xhblogs && systemctl is-active xhblogs"; then
  echo ">>> 完成，站点已更新"
else
  echo ">>> 构建失败，最后 25 行日志："
  ssh "${SSH_OPTS[@]}" "$HOST" "tail -25 /tmp/build.log"
  exit 1
fi
