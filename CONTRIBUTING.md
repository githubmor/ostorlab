# Contributing to Ostorlab

First of all, thank you for your interest in contributing to **Ostorlab**!

Ostorlab is an open-source project created and maintained by [@githubmor](https://github.com/githubmor). Contributions from developers, astronomy enthusiasts, and anyone interested in improving the project are welcome.

Whether you want to report a bug, suggest a feature, improve documentation, or contribute code, your help is appreciated.

## Ways to Contribute

You can contribute in several ways:

- **Bug Reports:** Report issues or unexpected behavior.
- **Feature Requests:** Suggest new astronomical tools, calculations, or improvements.
- **Code Contributions:** Fix bugs or implement new features.
- **Documentation:** Improve documentation, examples, and guides.
- **Feedback:** Share ideas and suggestions to make Ostorlab better.

## Getting Started

1. Fork the [Ostorlab repository](https://github.com/githubmor/ostorlab).
2. Clone your fork:

   ```bash
   git clone https://github.com/YOUR_USERNAME/ostorlab.git
   cd ostorlab
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a new branch:

   ```bash
   git checkout -b feature/your-feature-name
   ```

5. Make your changes and test them locally.

   ```bash
   npm run dev
   npm run build
   ```

6. Commit and push your changes.
7. Open a Pull Request against the `main` branch of the original repository.

## Branch Naming

Use descriptive branch names:

| Prefix | Purpose | Example |
|---|---|---|
| `feature/` | New features | `feature/solar-calculations` |
| `fix/` | Bug fixes | `fix/moon-phase-calculation` |
| `docs/` | Documentation | `docs/update-readme` |
| `refactor/` | Code improvements | `refactor/calendar-utils` |
| `chore/` | Maintenance | `chore/update-dependencies` |

## Commit Convention

Ostorlab follows [Conventional Commits](https://www.conventionalcommits.org/).

Use the following format:

```text
type(scope): description
```

Common commit types:

- `feat`: Introduce a new feature.
- `fix`: Fix a bug.
- `docs`: Documentation changes.
- `refactor`: Code restructuring without changing behavior.
- `style`: Formatting and styling changes.
- `test`: Add or update tests.
- `chore`: Maintenance tasks and dependency updates.

Examples:

```text
feat(calendar): add month navigation
feat(moon): improve phase visualization
fix(moon): correct phase calculation
docs(readme): update installation instructions
chore(deps): update dependencies
```

## Pull Request Guidelines

Before submitting a Pull Request:

- Make sure your changes are focused and clearly described.
- Follow the existing project structure and coding conventions.
- Test your changes locally.
- Ensure the production build succeeds.
- Include screenshots when submitting UI changes, if applicable.
- Link related issues when possible.

Pull Requests should target the `main` branch.

The project maintainer may review, request changes, or discuss proposed implementations before merging.

## Reporting Issues

If you find a bug or have an idea for a new feature, please create an issue:

[Open a GitHub Issue](https://github.com/githubmor/ostorlab/issues/new/choose)

Please provide enough information to understand the problem or proposal.

## Code of Conduct

Be respectful, constructive, and collaborative.

Different opinions and approaches are welcome. Keep discussions focused on improving the project.

## License

By contributing to Ostorlab, you agree that your contributions will be distributed under the project's [BSD 3-Clause License](LICENSE).

---

Thank you for helping make Ostorlab better!

**Ostorlab — Exploring the sky, one day at a time.** 🌙

Maintained by [@githubmor](https://github.com/githubmor).