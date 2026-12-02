#!/bin/sh
# Makes GuroPrep load faster on phones: Nginx compresses JavaScript, CSS and SVG too
# (Ubuntu's default compresses only HTML). Safe to run more than once.
# Usage: sudo sh /var/www/guroprep/server/enable-gzip.sh
set -e
CONF=/etc/nginx/conf.d/guroprep-gzip.conf
if grep -Eq '^\s*gzip_types' /etc/nginx/nginx.conf; then
  echo "nginx.conf already sets gzip_types; nothing to do."; exit 0
fi
cat > "$CONF" <<'EOF'
gzip_vary on;
gzip_comp_level 6;
gzip_min_length 1024;
gzip_types text/css application/javascript text/javascript application/json image/svg+xml text/plain;
EOF
if nginx -t; then
  systemctl reload nginx
  echo "Done. JavaScript and CSS are now compressed."
else
  rm -f "$CONF"
  echo "Nginx did not accept the setting; it was removed and nothing changed."
fi
