#!/bin/zsh
cd "${0:A:h}" || exit 1
port=${PORTFOLIO_PORT:-5173}
url="http://127.0.0.1:$port/"
if /usr/bin/curl --noproxy '*' -fs --max-time 2 "$url" | /usr/bin/grep -Fq '<title>Lucas Moreno · Data Science &amp; AI</title>'; then
  echo "Your portfolio is already running at $url"
  /usr/bin/open "$url"
  exit $?
fi

runtime="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node"
if [[ ! -x "$runtime" ]]; then
  runtime=$(command -v node)
fi
if [[ ! -x "$runtime" || ! -f node_modules/vite/bin/vite.js ]]; then
  echo "Could not find Node.js or Vite. Keep this launcher inside the website folder."
  exit 1
fi
echo "Keep this window open while viewing your portfolio. Press Control+C to stop."
exec "$runtime" node_modules/vite/bin/vite.js --host 127.0.0.1 --port "$port" --open
