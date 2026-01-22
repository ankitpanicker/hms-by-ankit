# Backend Architecture

This project uses **Supabase** as its backend-as-a-service (BaaS), which replaces a traditional Node.js/NestJS server. 

## Why Supabase?
- Provides a PostgreSQL database.
- Handles Authentication (Users/Roles).
- Provides instant APIs (PostgREST).
- Real-time subscriptions.

## "Running" the Backend
Since Supabase is a cloud service (or local Docker container), you do not "run" a Node server script. Instead:

1. **Ensure Supabase is reachable**: Check your `.env` variables.
2. **Apply Database Changes**: Use migrations in `supabase/migrations`.
   ```bash
   npx supabase db push
   ```

## Troubleshooting
If you need to verify the backend connection, check the browser console for network requests to `*.supabase.co`.
