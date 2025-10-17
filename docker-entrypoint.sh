#!/bin/sh

echo "=== Docker entrypoint starting ==="
echo "Math Practice App - Starting nginx..."

# List files in nginx html directory
echo "Files in /usr/share/nginx/html/:"
ls -la /usr/share/nginx/html/

# Start nginx
echo "Starting nginx..."
exec nginx -g 'daemon off;'
