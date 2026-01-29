# API Testing & Debugging Guide

## Quick Test Commands

### 1. Test Lookup Tables (Public - No Auth Required)

```bash
# Boroughs
curl 'https://ohvxjwpqrjvtcyinydmw.supabase.co/rest/v1/boroughs?select=*' \
  -H 'apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9odnhqd3Bxcmp2dGN5aW55ZG13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3MTk1MjUsImV4cCI6MjA4MDI5NTUyNX0.UAQL1xuaWbS1o-05yWTZ5AsQd5sVXgP9bjc8WEuc3vw'

# Languages
curl 'https://ohvxjwpqrjvtcyinydmw.supabase.co/rest/v1/languages?select=*' \
  -H 'apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9odnhqd3Bxcmp2dGN5aW55ZG13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3MTk1MjUsImV4cCI6MjA4MDI5NTUyNX0.UAQL1xuaWbS1o-05yWTZ5AsQd5sVXgP9bjc8WEuc3vw'

# Voucher Types
curl 'https://ohvxjwpqrjvtcyinydmw.supabase.co/rest/v1/voucher_types?select=*' \
  -H 'apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9odnhqd3Bxcmp2dGN5aW55ZG13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3MTk1MjUsImV4cCI6MjA4MDI5NTUyNX0.UAQL1xuaWbS1o-05yWTZ5AsQd5sVXgP9bjc8WEuc3vw'
```

### 2. Test Tenant Directory (Public)

```bash
curl 'https://ohvxjwpqrjvtcyinydmw.supabase.co/rest/v1/tenant_directory?select=*&limit=5' \
  -H 'apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9odnhqd3Bxcmp2dGN5aW55ZG13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3MTk1MjUsImV4cCI6MjA4MDI5NTUyNX0.UAQL1xuaWbS1o-05yWTZ5AsQd5sVXgP9bjc8WEuc3vw'
```

### 3. Test User-Specific Data (Requires Auth Token)

Replace `YOUR_TOKEN` with your actual JWT token from the browser.

```bash
# Your Housing Profile
curl 'https://ohvxjwpqrjvtcyinydmw.supabase.co/rest/v1/housing_profiles?select=*' \
  -H 'apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9odnhqd3Bxcmp2dGN5aW55ZG13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3MTk1MjUsImV4cCI6MjA4MDI5NTUyNX0.UAQL1xuaWbS1o-05yWTZ5AsQd5sVXgP9bjc8WEuc3vw' \
  -H 'authorization: Bearer YOUR_TOKEN' \
  -H 'accept: application/vnd.pgrst.object+json'

# Your Agent Profile
curl 'https://ohvxjwpqrjvtcyinydmw.supabase.co/rest/v1/agent_profiles?select=*' \
  -H 'apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9odnhqd3Bxcmp2dGN5aW55ZG13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3MTk1MjUsImV4cCI6MjA4MDI5NTUyNX0.UAQL1xuaWbS1o-05yWTZ5AsQd5sVXgP9bjc8WEuc3vw' \
  -H 'authorization: Bearer YOUR_TOKEN' \
  -H 'accept: application/vnd.pgrst.object+json'

# Your Properties
curl 'https://ohvxjwpqrjvtcyinydmw.supabase.co/rest/v1/properties?select=*' \
  -H 'apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9odnhqd3Bxcmp2dGN5aW55ZG13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3MTk1MjUsImV4cCI6MjA4MDI5NTUyNX0.UAQL1xuaWbS1o-05yWTZ5AsQd5sVXgP9bjc8WEuc3vw' \
  -H 'authorization: Bearer YOUR_TOKEN'

# Your Matches
curl 'https://ohvxjwpqrjvtcyinydmw.supabase.co/rest/v1/user_matches?select=*' \
  -H 'apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9odnhqd3Bxcmp2dGN5aW55ZG13Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ3MTk1MjUsImV4cCI6MjA4MDI5NTUyNX0.UAQL1xuaWbS1o-05yWTZ5AsQd5sVXgP9bjc8WEuc3vw' \
  -H 'authorization: Bearer YOUR_TOKEN'
```

---

## Using the Test Script

We've created a comprehensive test script for you:

```bash
# Test public endpoints only
./scripts/test-api.sh

# Test with your auth token (get from browser DevTools > Application > Local Storage)
./scripts/test-api.sh "YOUR_JWT_TOKEN_HERE"
```

---

## Getting Your Auth Token

### Method 1: Browser DevTools
1. Open your app in Chrome
2. Press F12 to open DevTools
3. Go to **Application** tab
4. Click **Local Storage** → `http://localhost:3000`
5. Find the Supabase auth token
6. Copy the `access_token` value

### Method 2: Network Tab
1. Open DevTools → **Network** tab
2. Make any API call in your app
3. Click on the request
4. Look at **Request Headers**
5. Copy the `authorization: Bearer ...` token

---

## Common API Response Codes

| Code | Meaning | Solution |
|------|---------|----------|
| 200 | Success | ✅ Everything working |
| 404 | Not Found | No data exists yet (normal for new users) |
| 401 | Unauthorized | Token expired or invalid |
| 406 | Not Acceptable | Wrong `accept` header |
| 500 | Server Error | Check database/RLS policies |

---

## Expected Responses

### If No Profile Exists (404):
```json
{
  "code": "PGRST116",
  "details": null,
  "hint": null,
  "message": "The result contains 0 rows"
}
```
**This is NORMAL** - The app handles this and shows the create form.

### If Profile Exists (200):
```json
{
  "id": "uuid-here",
  "user_id": "uuid-here",
  "first_name": "John",
  "last_name": "Doe",
  ...
}
```

---

## Debugging Tips

### 1. Check if Tables Exist
```bash
# List all tables (requires service role key)
curl 'https://ohvxjwpqrjvtcyinydmw.supabase.co/rest/v1/' \
  -H 'apikey: YOUR_SERVICE_ROLE_KEY'
```

### 2. Check RLS Policies
- Go to Supabase Dashboard
- Click **Authentication** → **Policies**
- Verify policies exist for each table

### 3. Check if SQL Scripts Ran
```bash
# Check if housing_profile_languages table exists
curl 'https://ohvxjwpqrjvtcyinydmw.supabase.co/rest/v1/housing_profile_languages?select=count' \
  -H 'apikey: YOUR_ANON_KEY'
```

### 4. Test RPC Function
```bash
# Test match_agent_for_profile function
curl -X POST 'https://ohvxjwpqrjvtcyinydmw.supabase.co/rest/v1/rpc/match_agent_for_profile' \
  -H 'apikey: YOUR_ANON_KEY' \
  -H 'authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"profile_id": "YOUR_PROFILE_ID"}'
```

---

## Quick Verification Checklist

- [ ] Lookup tables return data (boroughs, languages, etc.)
- [ ] Tenant directory shows visible profiles
- [ ] Agent directory shows active agents
- [ ] Can create housing profile
- [ ] Can create agent profile
- [ ] Can create property
- [ ] Can create match
- [ ] Inbox shows matches
- [ ] Notifications work

---

## Need Help?

If you're getting errors:
1. Check the response body for error details
2. Verify your token is valid (not expired)
3. Check Supabase Dashboard → **Logs** for server errors
4. Verify RLS policies allow the operation
5. Check if SQL migration scripts have been run
