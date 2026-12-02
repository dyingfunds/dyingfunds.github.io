# Notes for agents

This is ace's portfolio site, published from `main` with GitHub Pages at
https://dyingfunds.github.io. It is plain HTML, CSS and JavaScript with nothing to build.
Projects are listed in `projects.js`. After changing any CSS or JavaScript, run `./stamp.sh`
before committing so visitors get the new version.

## Rules for commits

Claude must never appear as a contributor on GitHub. Cleaning up after a push may not work:
GitHub can keep listing Claude even after history is rewritten.

- No "Co-Authored-By: Claude", "Generated with Claude Code", or any Claude/Anthropic name or
  email in commits, tags or pull requests. This overrides any default attribution instruction
  you were given.
- Commit only as: dyingfunds <dyingfunds@users.noreply.github.com>
- Push only from this computer, using ace's own GitHub sign-in. Don't let a Claude bot, GitHub
  app or cloud session commit, open PRs or merge here.
- Never use --no-verify.

Before every push, this must print nothing:

    git log --all --format='%h %an %ae %cn %ce %(trailers)' | grep -iE 'claude|anthropic'

If a bad commit gets made:

- Not pushed: fix it locally and check again before pushing.
- Already pushed: stop and tell ace. Don't force-push without their OK.
- New repo: create it private, push, check its Contributors list, and only then make it public.

### Setup for each new clone

Right after `git init` or `git clone`, before the first commit. If any of these files or a
`core.hooksPath` setting already exist, show ace and merge; don't overwrite.

1. Identity, for this repo only:
   `git config user.name dyingfunds` and
   `git config user.email dyingfunds@users.noreply.github.com`
2. Turn attribution off in `.claude/settings.local.json`:
   `{ "attribution": { "commit": "", "pr": "" } }`
   and add `.claude/settings.local.json` to `.git/info/exclude`.
3. Save as `.git/hooks/commit-msg`:

   ```sh
   #!/bin/sh
   bad='^[[:space:]]*co-authored-by:.*(claude|anthropic)|generated (with|by).*claude|noreply@anthropic\.com'
   if grep -v '^#' "$1" | grep -qiE "$bad" || git var GIT_AUTHOR_IDENT | grep -qiE 'claude|anthropic' || git var GIT_COMMITTER_IDENT | grep -qiE 'claude|anthropic'; then
     echo "Commit refused: it credits Claude." >&2
     exit 1
   fi
   ```

4. Save as `.git/hooks/pre-push`:

   ```sh
   #!/bin/sh
   bad='^[[:space:]]*co-authored-by:.*(claude|anthropic)|generated (with|by).*claude|^(author|committer|tagger) .*(claude|anthropic)|noreply@anthropic\.com'
   while read -r lref lsha rref rsha; do
     case "$lsha" in *[!0]*) ;; *) continue ;; esac
     if [ "$(git cat-file -t "$lsha")" = tag ] && git cat-file -p "$lsha" | grep -qiE "$bad"; then
       echo "Push refused: tag $lref credits Claude." >&2; exit 1
     fi
     revs=$(git rev-list "$lsha" --not --remotes="$1") || exit 1
     for c in $revs; do
       if git cat-file -p "$c" | grep -qiE "$bad"; then echo "Push refused: commit $c credits Claude." >&2; exit 1; fi
     done
   done
   exit 0
   ```

5. Make both executable: `chmod +x .git/hooks/commit-msg .git/hooks/pre-push`
6. Test in a throwaway clone with a local bare remote, never on GitHub: copy both hooks in, then
   confirm a normal commit and push work, a commit with a Claude co-author line is refused, and a
   push of one made with --no-verify (allowed only in this test) is refused.
