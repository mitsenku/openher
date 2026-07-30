#!/usr/bin/env bash
# ============================================
#  leettrack - Linux/macOS Installation Script
# ============================================

set -e

echo ""
echo "  ========================================"
echo "   leettrack - LeetCode Tracker CLI"
echo "   Linux/macOS Installation"
echo "  ========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if command -v node &> /dev/null; then
    echo -e "${GREEN}[+]${NC} Node.js found: $(node --version)"
else
    echo -e "${YELLOW}[!]${NC} Node.js is not installed."
    echo -e "${CYAN}[*]${NC} Attempting to install Node.js..."

    # Detect package manager and install
    if command -v apt-get &> /dev/null; then
        echo -e "${CYAN}[*]${NC} Using apt (Debian/Ubuntu)..."
        curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
        sudo apt-get install -y nodejs

    elif command -v dnf &> /dev/null; then
        echo -e "${CYAN}[*]${NC} Using dnf (Fedora/RHEL)..."
        curl -fsSL https://rpm.nodesource.com/setup_lts.x | sudo bash -
        sudo dnf install -y nodejs

    elif command -v yum &> /dev/null; then
        echo -e "${CYAN}[*]${NC} Using yum (CentOS/RHEL)..."
        curl -fsSL https://rpm.nodesource.com/setup_lts.x | sudo bash -
        sudo yum install -y nodejs

    elif command -v pacman &> /dev/null; then
        echo -e "${CYAN}[*]${NC} Using pacman (Arch)..."
        sudo pacman -S --noconfirm nodejs npm

    elif command -v brew &> /dev/null; then
        echo -e "${CYAN}[*]${NC} Using Homebrew (macOS)..."
        brew install node

    else
        echo -e "${RED}[X]${NC} Could not detect package manager."
        echo "    Please install Node.js manually: https://nodejs.org/en/download/"
        exit 1
    fi

    # Verify installation
    if command -v node &> /dev/null; then
        echo -e "${GREEN}[+]${NC} Node.js installed: $(node --version)"
    else
        echo -e "${RED}[X]${NC} Node.js installation failed."
        echo "    Please install manually: https://nodejs.org/en/download/"
        exit 1
    fi
fi

echo ""

# Check npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}[X]${NC} npm not found. Please install npm."
    exit 1
fi

# Navigate to script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Install dependencies
echo -e "${CYAN}[*]${NC} Installing dependencies..."
npm install
echo -e "${GREEN}[+]${NC} Dependencies installed."
echo ""

# Link globally
echo -e "${CYAN}[*]${NC} Linking leettrack globally..."
if sudo npm link 2>/dev/null || npm link 2>/dev/null; then
    echo -e "${GREEN}[+]${NC} Linked globally. You can now use 'leettrack' from anywhere."
else
    echo -e "${YELLOW}[!]${NC} Could not link globally. You can still use:"
    echo "    node $SCRIPT_DIR/bin/leettrack.js"
fi
echo ""

# Verify
echo -e "${CYAN}[*]${NC} Verifying installation..."
node bin/leettrack.js --version
echo ""

echo "  ========================================"
echo -e "  ${GREEN}Installation Complete!${NC}"
echo "  ========================================"
echo ""
echo "  Usage:"
echo "    leettrack stats <username>"
echo "    leettrack today <username>"
echo "    leettrack daily <username>"
echo "    leettrack streak <username>"
echo "    leettrack compare <user1> <user2>"
echo "    leettrack track <username>"
echo "    leettrack list"
echo ""
echo "  Add --pretty for colored human-readable output."
echo ""
