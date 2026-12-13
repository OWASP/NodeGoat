# Submission Notes — NodeGoat Mini Project

## Current status

- Branch kerja: `mini-project-remediation`.
- Local remediation and documentation are in the working tree.
- `origin` in the inherited Git metadata still points to `https://github.com/OWASP/NodeGoat.git`.
- Do not push to `origin` until it has been changed to the personal fork.
- GitHub account connected for this review: `Connor800`.

## After creating the fork on GitHub

Create the fork of `OWASP/NodeGoat` under the personal account, then run from the local NodeGoat repository:

```bash
git remote rename origin upstream
git remote add origin https://github.com/Connor800/NodeGoat.git
git remote -v
git push -u origin mini-project-remediation
```

Then open a Pull Request from `Connor800:mini-project-remediation` to `OWASP:master` (or the course-specified base branch). Do not claim the PR is merged until GitHub shows the merged state.

## Browser retest remaining

The only functional browser verification still outstanding in this package is the final Research UI flow for `AAPL`; steps and expected target URL are in `REPORT.md`, Finding 1.
