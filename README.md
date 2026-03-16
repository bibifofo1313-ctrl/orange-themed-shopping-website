# OrangeShop

React + Vite implementation of the provided Figma Make storefront:

- Source design: <https://www.figma.com/make/fcEqMTQ0IOnDXLK7YSQW9g/Orange-Themed-Shopping-Website--Community-?t=3hKWUbdI46NP8tfa-1>

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Google Auth

The login and signup modal now use `supabase.auth.signInWithOAuth({ provider: "google" })`.

For this to work in your Supabase project:

1. Enable the Google provider in `Authentication -> Providers -> Google`.
2. In Google Cloud, create a Web OAuth client and add your app origin, for example `http://localhost:5173`.
3. Add your Supabase callback URL as an authorized redirect URI:
   `https://<your-project-ref>.supabase.co/auth/v1/callback`
4. In Supabase Auth URL settings, make sure your local and production app URLs are in the redirect allow list.
