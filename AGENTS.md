<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Pin Nitro to the Vercel preset so production builds emit Vercel-compatible output while Lovable previews remain unchanged.
- Keep analysis scores and assistant chat records server-generated; authenticated users may only create their own user messages and read their own analyses.
- Bundle a versioned, attributed occupation/skills taxonomy locally and score it deterministically on the server so resume text never needs to be sent to a taxonomy service.
- Serve a project-owned SVG favicon from the root route so browser tabs and bookmarks use the ResumeAI brand instead of template branding.
