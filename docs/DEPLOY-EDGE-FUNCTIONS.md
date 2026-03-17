# Deploy Supabase Edge Functions

Admin features (create/edit/delete properties, create/delete/update users) call **Supabase Edge Functions**. If those functions are not deployed, the app will get **CORS** or **net::ERR_FAILED** errors when creating a property or managing users.

## Deploy all admin functions

With the [Supabase CLI](https://supabase.com/docs/guides/cli) installed and your project linked:

```bash
# From the project root (where supabase/ lives)
supabase link
# Enter your project ref and database password when prompted

# Deploy every function used by the app
supabase functions deploy admin-create-user
supabase functions deploy admin-delete-user
supabase functions deploy admin-update-user
supabase functions deploy admin-properties
```

Or deploy in one go:

```bash
supabase functions deploy
```

## Verify

After deploying, create a property from the admin panel (**Admin → Properties → Add Property**). If the request succeeds, the functions are live. If you still see CORS or `net::ERR_FAILED`, check:

1. **Origin** — The app origin (e.g. `http://localhost:8080`) must match where you run the app. Edge Functions use `Access-Control-Allow-Origin: *` so any origin is allowed.
2. **Auth** — You must be logged in as an **admin** or **editor** (for properties). The request sends your session JWT in the `Authorization` header; if the token is missing or expired, you get 401 and the app may show a generic error.

## Local development (optional)

To run Edge Functions locally:

```bash
supabase functions serve
```

Then point your app at the local functions URL (see Supabase docs for the exact URL and env setup).
