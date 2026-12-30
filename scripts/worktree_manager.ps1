<#
.SYNOPSIS
  Zero-collision Git Worktree manager for running parallel HistoryStep chats cleanly.

.DESCRIPTION
  Prevents .git/index.lock collisions and cross-chat file interference when working
  on two streams simultaneously (e.g., main web app + Amazon KDP books).
  Creates an isolated sibling folder (C:\Projects\historystep-<name>) on its own
  branch, links node_modules via a zero-copy NTFS junction, and copies local .env*
  files (ignored by git) so every script works immediately without npm install.

.EXAMPLE
  .\scripts\worktree_manager.ps1 -Create kdp
  .\scripts\worktree_manager.ps1 -List
  .\scripts\worktree_manager.ps1 -Remove kdp
#>
[CmdletBinding()]
param(
  [string]$Create,
  [string]$Remove,
  [switch]$List,
  [string]$BaseBranch = "main"
)

$ErrorActionPreference = "Stop"
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$ParentDir = Split-Path $RepoRoot -Parent
$RepoName = Split-Path $RepoRoot -Leaf

if ($List -or (-not $Create -and -not $Remove)) {
  Write-Host "Active Git Worktrees:" -ForegroundColor Cyan
  git -C $RepoRoot worktree list
  exit 0
}

if ($Create) {
  $slug = ($Create.ToLower() -replace '[^a-z0-9_-]', '-')
  $targetDir = Join-Path $ParentDir "$RepoName-$slug"
  $branchName = "worktree/$slug"

  if (Test-Path $targetDir) {
    Write-Error "Target worktree folder already exists: $targetDir"
  }

  $existingBranch = git -C $RepoRoot branch --list $branchName
  if ($existingBranch) {
    Write-Host "Attaching worktree $targetDir to existing branch $branchName..." -ForegroundColor Cyan
    git -C $RepoRoot worktree add $targetDir $branchName
  } else {
    Write-Host "Creating worktree $targetDir on new branch $branchName (from $BaseBranch)..." -ForegroundColor Cyan
    git -C $RepoRoot worktree add -b $branchName $targetDir $BaseBranch
  }

  # Zero-copy NTFS junction for node_modules so scripts run immediately
  $srcNodeModules = Join-Path $RepoRoot "node_modules"
  $dstNodeModules = Join-Path $targetDir "node_modules"
  if ((Test-Path $srcNodeModules) -and -not (Test-Path $dstNodeModules)) {
    cmd /c mklink /J "`"$dstNodeModules`"" "`"$srcNodeModules`"" | Out-Null
    Write-Host "Linked node_modules via NTFS junction (0 extra disk space)." -ForegroundColor Green
  }

  # Copy untracked .env* files if present
  Get-ChildItem -Path $RepoRoot -Filter ".env*" -File -Force -ErrorAction SilentlyContinue | ForEach-Object {
    Copy-Item -Path $_.FullName -Destination (Join-Path $targetDir $_.Name) -Force
    Write-Host "Copied local $($_.Name)" -ForegroundColor DarkGray
  }

  Write-Host "`nReady! Open $targetDir in a separate Antigravity window/chat." -ForegroundColor Green
  Write-Host "When done, merge $branchName into main and run: .\scripts\worktree_manager.ps1 -Remove $slug" -ForegroundColor Yellow
  exit 0
}

if ($Remove) {
  $slug = ($Remove.ToLower() -replace '[^a-z0-9_-]', '-')
  $targetDir = Join-Path $ParentDir "$RepoName-$slug"

  if (-not (Test-Path $targetDir)) {
    Write-Error "Worktree folder not found: $targetDir"
  }

  # CRITICAL on Windows: unlink junction with rmdir BEFORE removing directory so main's node_modules is untouched!
  $dstNodeModules = Join-Path $targetDir "node_modules"
  if (Test-Path $dstNodeModules) {
    $item = Get-Item $dstNodeModules -Force
    if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
      cmd /c rmdir "`"$dstNodeModules`"" | Out-Null
      Write-Host "Safely unlinked node_modules junction." -ForegroundColor Green
    }
  }

  git -C $RepoRoot worktree remove $targetDir
  Write-Host "Removed worktree $targetDir cleanly." -ForegroundColor Green
  Write-Host "Optional: delete merged branch with: git branch -d worktree/$slug" -ForegroundColor DarkGray
  exit 0
}
