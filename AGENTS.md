<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Data and accounts live in Lovable Cloud. Signed-in pages sit under `src/routes/_authenticated/` and read/write with the browser client under row-level security; query definitions live in `src/lib/queries.ts`. Why: access is enforced by the database, not the page.
- Roles (`admin`, `client`) live in `user_roles` and are checked with `has_role()`; the first account to sign up becomes admin. Why: the user asked for admin/client accounts without a separate admin setup step.
- Public certificate lookup goes only through the `verify_certificate` database function (one number in, one certificate out), called from `src/lib/verify.functions.ts`. Why: signed-out visitors must never list certificates.
- The status rule (revoked > expired > valid) exists in `getStatus()` and in the `record_verification` database function; change both together.
- `src/hooks/use-auth.tsx` holds the app's only auth state subscriber. Why: several subscribers thrash the router and cache.
