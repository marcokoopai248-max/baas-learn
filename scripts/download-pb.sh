#!/bin/bash
# Download PocketBase binary for local development (without Docker)

set -e

PB_VERSION="0.25.9"
INSTALL_DIR="$(cd "$(dirname "$0")/../backend" && pwd)"

# Detect OS and architecture
OS=$(uname -s | tr '[:upper:]' '[:lower:]')
ARCH=$(uname -m)

case "$ARCH" in
    x86_64)  ARCH="amd64" ;;
    aarch64) ARCH="arm64" ;;
    arm64)   ARCH="arm64" ;;
    *)
        echo "Unsupported architecture: $ARCH"
        exit 1
        ;;
esac

case "$OS" in
    linux|darwin) ;;
    *)
        echo "Unsupported OS: $OS"
        exit 1
        ;;
esac

URL="https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_${OS}_${ARCH}.zip"
DEST="$INSTALL_DIR/pocketbase"

echo "Downloading PocketBase v${PB_VERSION} for ${OS}/${ARCH}..."
echo "URL: $URL"

wget -q "$URL" -O /tmp/pocketbase.zip
unzip -o /tmp/pocketbase.zip -d "$INSTALL_DIR" pocketbase
rm /tmp/pocketbase.zip
chmod +x "$DEST"

echo ""
echo "PocketBase installed at: $DEST"
echo ""
echo "To start:"
echo "  cd $INSTALL_DIR"
echo "  ./pocketbase serve"
echo ""
echo "App:   http://127.0.0.1:8090"
echo "Admin: http://127.0.0.1:8090/_/"
