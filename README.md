# Tesco Auto — setup with Supabase (free tier) + pnpm

## 1. Install
```
pnpm install
```

## 2. Create the Supabase project (free, no card)
1. supabase.com → sign in → **New project** (name `tesco-auto`, pick a region near you, set a database password and save it).
2. **Authentication → Sign In / Providers → Email**: turn **Confirm email OFF** (simple demo setup) → Save.
3. **SQL Editor → New query** → paste the whole of `supabase/schema.sql` → **Run**. It creates every table, security rule, function, realtime setting and the photo buckets.
4. **Project Settings → API**: copy the **Project URL** and the **anon public** key.

## 3. Environment variables
```
cp .env.example .env.local
```
Fill `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then run `pnpm dev`.
(Never use the `service_role` key in this project.)

## 4. Make yourself the Owner
1. Run `pnpm dev`, open the site, go to `/account` or `/admin`, and **sign up** with your email.
2. In Supabase **SQL Editor** run (change the email/name):
```
insert into public.staff (uid, name, email, role)
select id, 'Your Name', email, 'Owner' from auth.users where email = 'jmaina6869@gmail.com'
on conflict (uid) do update set role = 'Owner';
```
3. Sign out and in again → `/admin` opens. Add other staff from **Users & roles**.

## 5. Photos
Vehicle and blog photos upload to Supabase Storage (buckets `vehicles`, `site`, created by the SQL). Customer documents go to the private `customer-documents` bucket.

## Notes
- The shipment tracker is public by design (anyone with a shipment ID can look it up), so shipment rows are readable without sign-in.
- Password-reset emails link back to `/account/profile`. Add your site URL under **Authentication → URL Configuration** when you deploy.
- If you later turn "Confirm email" ON, new customers must click the link in their email before signing in.