#!/usr/bin/env bash
#
# Build a distributable plugin ZIP.
#
# Reads the version from readme.txt ("Stable tag:" line), verifies it matches
# the version in vertical-sidebar-navigation.php, copies the plugin files into
# a staging directory while honouring .distignore, then zips the result.
#
# Output directory (in order of precedence):
#   1. $OUTPUT_DIR environment variable, if set.
#   2. Workspace mode: ../../Builds/ relative to plugin root, if that directory
#      exists. This is the local-development convention where the GitHub plugin
#      folder lives under vertical-navigation-wp-plugin/GitHub/<slug>/.
#   3. CI fallback: <plugin-root>/build/ (used by GitHub Actions).
#
# Usage: bash bin/build-zip.sh
#

set -euo pipefail

PLUGIN_SLUG="vertical-sidebar-navigation"
ROOT_DIR="$( cd -- "$( dirname -- "${BASH_SOURCE[0]}" )/.." && pwd )"

# Decide where the ZIP should land.
if [ -n "${OUTPUT_DIR:-}" ]; then
	BUILD_DIR="${OUTPUT_DIR}"
elif [ -d "${ROOT_DIR}/../../Builds" ]; then
	BUILD_DIR="$( cd -- "${ROOT_DIR}/../../Builds" && pwd )"
else
	BUILD_DIR="${ROOT_DIR}/build"
fi

mkdir -p "${BUILD_DIR}"
STAGING_DIR="${BUILD_DIR}/${PLUGIN_SLUG}"

# --- Read & cross-check version --------------------------------------------

README="${ROOT_DIR}/readme.txt"
PHP_HEADER="${ROOT_DIR}/${PLUGIN_SLUG}.php"

[ -f "${README}" ] || { echo "ERROR: readme.txt not found" >&2; exit 1; }
[ -f "${PHP_HEADER}" ] || { echo "ERROR: ${PLUGIN_SLUG}.php not found" >&2; exit 1; }

VERSION="$( grep -E '^Stable tag:' "${README}" | head -n1 | sed -E 's/^Stable tag:[[:space:]]*//' | tr -d '[:space:]' )"
PHP_VERSION="$( grep -E '^[[:space:]]*\*[[:space:]]*Version:' "${PHP_HEADER}" | head -n1 | sed -E 's/^[[:space:]]*\*[[:space:]]*Version:[[:space:]]*//' | tr -d '[:space:]' )"
CONST_VERSION="$( grep -E "define\(\s*'VSN_VERSION'" "${PHP_HEADER}" | head -n1 | sed -E "s/.*'VSN_VERSION'[[:space:]]*,[[:space:]]*'([^']+)'.*/\1/" )"
PKG_VERSION="$( grep -E '"version"' "${ROOT_DIR}/package.json" | head -n1 | sed -E 's/.*"version"[[:space:]]*:[[:space:]]*"([^"]+)".*/\1/' )"

if [ -z "${VERSION}" ]; then
	echo "ERROR: Could not read Stable tag from readme.txt" >&2
	exit 1
fi

if [ "${VERSION}" != "${PHP_VERSION}" ] || [ "${VERSION}" != "${CONST_VERSION}" ] || [ "${VERSION}" != "${PKG_VERSION}" ]; then
	echo "ERROR: Version mismatch — readme.txt='${VERSION}', ${PLUGIN_SLUG}.php header='${PHP_VERSION}', VSN_VERSION='${CONST_VERSION}', package.json='${PKG_VERSION}'" >&2
	exit 1
fi

echo "Building ${PLUGIN_SLUG} v${VERSION}..."

# --- Stage --------------------------------------------------------------

rm -rf "${STAGING_DIR}"
mkdir -p "${STAGING_DIR}"

# Use rsync with .distignore as exclude list.
EXCLUDES=()
if [ -f "${ROOT_DIR}/.distignore" ]; then
	while IFS= read -r line; do
		# Skip blank lines and comments.
		[ -z "${line}" ] && continue
		[[ "${line}" =~ ^# ]] && continue
		EXCLUDES+=( "--exclude=${line}" )
	done < "${ROOT_DIR}/.distignore"
fi

rsync -a "${EXCLUDES[@]}" --exclude="build" --exclude=".git" "${ROOT_DIR}/" "${STAGING_DIR}/"

# --- Zip --------------------------------------------------------------

ZIP_PATH="${BUILD_DIR}/${PLUGIN_SLUG}-${VERSION}.zip"
rm -f "${ZIP_PATH}"

cd "${BUILD_DIR}"
zip -rq "${ZIP_PATH}" "${PLUGIN_SLUG}"

# Clean up staging.
rm -rf "${STAGING_DIR}"

SIZE="$( du -h "${ZIP_PATH}" | awk '{print $1}' )"
echo "OK — ${ZIP_PATH} (${SIZE})"
