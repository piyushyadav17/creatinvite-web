# Invitation storage

Guest working drafts remain session-local. Explicit save after verified login/profile completion stores a versioned draft in Supabase. Stable UUIDs prevent duplicate saves on retry; dashboard lists owner drafts with pagination and supports edit, duplicate and permanent deletion. Older browser drafts require explicit import. Public links and publishing are deferred. No secret keys. Concurrent edits currently use last successful write; no automatic conflict merge. Logout clears only local state.
