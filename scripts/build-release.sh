#!/usr/bin/env bash
set -euo pipefail

version="${1:-0.1.0}"
repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
dist_dir="${repo_root}/dist"
package_dir="${dist_dir}/deploypanel-${version}"

rm -rf "${package_dir}"
mkdir -p "${package_dir}"

cp -R "${repo_root}/apps" "${package_dir}/apps"
cp -R "${repo_root}/database" "${package_dir}/database"
cp -R "${repo_root}/docs" "${package_dir}/docs"
cp -R "${repo_root}/scripts" "${package_dir}/scripts"
cp -R "${repo_root}/services" "${package_dir}/services"
cp "${repo_root}/package.json" "${package_dir}/package.json"
cp "${repo_root}/package-lock.json" "${package_dir}/package-lock.json"
cp "${repo_root}/docker-compose.yml" "${package_dir}/docker-compose.yml"
cp "${repo_root}/README.md" "${package_dir}/README.md"
cp "${repo_root}/.env.example" "${package_dir}/.env.example"

tar -czf "${dist_dir}/deploypanel-${version}.tar.gz" -C "${dist_dir}" "deploypanel-${version}"

if command -v sha256sum >/dev/null 2>&1; then
  sha256sum "${dist_dir}/deploypanel-${version}.tar.gz" > "${dist_dir}/deploypanel-${version}.tar.gz.sha256"
fi

echo "Release package created: ${dist_dir}/deploypanel-${version}.tar.gz"
