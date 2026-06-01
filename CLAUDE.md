# CLAUDE.md

This file provides guidance for AI assistants (Claude and others) working in this repository.

## Repository Overview

**agent_projects02** is a bootstrap repository owned by `aaegea123`. It is currently in its initial setup phase — no application code exists yet. The repository is configured for Python development and integrates Claude Code Action for AI-assisted development directly on GitHub PRs and issues.

- **License:** MIT
- **Primary language:** Python (inferred from `.gitignore` coverage)
- **CI/CD:** GitHub Actions with Claude Code Action

## Repository Structure

```
agent_projects02/
├── .github/
│   └── workflows/
│       └── claude.yml       # Claude Code Action CI workflow
├── .gitignore               # Python-focused ignore rules
├── LICENSE                  # MIT License
├── README.md                # Minimal project title only
└── CLAUDE.md                # This file
```

There is no application code yet. When adding code, follow the conventions below.

## CI/CD: Claude Code Action

The workflow at `.github/workflows/claude.yml` triggers Claude to assist automatically on:

- **Pull requests** — when a PR is opened or new commits are pushed (`synchronize`)
- **Issue comments** — when a comment is created on any issue

The action uses `anthropics/claude-code-action@v1` and requires the `ANTHROPIC_API_KEY` repository secret to be set in GitHub → Settings → Secrets and variables → Actions.

## Development Conventions

### Language & Tooling

This repository is configured for **Python**. When introducing code, follow these defaults unless a specific stack is decided:

- **Python version:** Use Python 3.11+ unless constrained otherwise
- **Package manager:** Prefer `uv` (noted in `.gitignore`); `pip`/`venv` also acceptable
- **Formatter:** `ruff format` (`.ruff_cache/` is gitignored, indicating ruff is the intended linter/formatter)
- **Linter:** `ruff check`
- **Type checker:** `mypy` (`.mypy_cache/` is gitignored)
- **Test runner:** `pytest` (`.pytest_cache/` and `htmlcov/` are gitignored)

### File Layout (when code is added)

Follow standard Python project layout:

```
src/<package_name>/     # Application source code
tests/                  # pytest test files (test_*.py or *_test.py)
pyproject.toml          # Project metadata and tool config
uv.lock / requirements.txt  # Pinned dependencies
```

### Code Style

- Follow PEP 8 conventions; `ruff` enforces these automatically
- Use type hints throughout; run `mypy` for static checks
- Keep functions small and focused; prefer explicit over implicit
- Do not suppress linter warnings without a documented reason

### Testing

- Write tests for all non-trivial logic
- Place tests in `tests/` mirroring the `src/` structure
- Run the full suite before pushing: `pytest`
- Aim for meaningful coverage, not 100% at all costs

### Environment & Secrets

- Never commit `.env`, credentials, or API keys
- Use environment variables for all secrets
- `.env` and `.envrc` are gitignored; load them locally with `direnv` or `python-dotenv`
- The only secret currently in use is `ANTHROPIC_API_KEY` (for the CI workflow)

## Git Workflow

### Branches

- **`main`** — stable branch; PRs must pass CI before merge
- Feature branches use descriptive names: `feature/<description>`, `fix/<description>`, `claude/<description>`

### Commits

- Write commit messages in the imperative mood: `Add feature X`, `Fix bug in Y`
- Keep commits focused on a single logical change
- Do not include generated files, secrets, or build artifacts

### Pull Requests

- Open a PR against `main` for all changes
- The Claude Code Action will automatically review and assist
- Ensure `ruff`, `mypy`, and `pytest` pass locally before opening a PR

## Common Tasks for AI Assistants

When working in this repo, AI assistants should:

1. **Bootstrap a new feature** — create source files under `src/`, add tests under `tests/`, update `pyproject.toml` if new dependencies are needed
2. **Fix a bug** — locate the relevant module, write a failing test first, then fix the code
3. **Add CI steps** — edit `.github/workflows/claude.yml` or add new workflow files; always run lint, type-check, and tests in CI
4. **Update dependencies** — use `uv add <package>` or update `pyproject.toml`; commit the lock file
5. **Answer questions** — the repo is early-stage, so lean on `.gitignore` and workflow config as the authoritative signal of intended tooling

## Repository State (as of June 2026)

The project is in its **initial scaffolding phase**. The next expected steps are:

- Define project purpose and add a meaningful `README.md`
- Create `pyproject.toml` with project metadata and dependencies
- Add application source code under `src/`
- Add initial test suite under `tests/`
- Expand CI to run linting, type checking, and tests automatically
