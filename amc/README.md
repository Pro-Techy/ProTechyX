# Adura Music Consult

A responsive website for Adura Music Consult built with Astro and React. It includes the public website, programme and fee information, registration enquiries, an instrument enquiry shop, learning resources, and a student portal interface.

## Open the project

This AMC project lives in the `amc/` folder of the ProTechyX repository. It is kept separate from the ProTechy main website. If you later deploy AMC through Vercel, use a separate Vercel project and set its Root Directory to `amc`; do not change the existing ProTechy project’s Root Directory.

1. Install Node.js (the current LTS version) if it is not already on your computer.
2. Download and unzip the project.
3. Open the unzipped `adura-music-consult` folder in VS Code.
4. In VS Code, choose **Terminal → New Terminal** and run:

   ```bash
   npm install
   npm run dev
   ```

5. Open the local address printed in the terminal (usually `http://localhost:4321`).

To make a production build, run `npm run build`. Astro writes the static site to `dist/`.

## Connect Supabase

The local project is configured with AMC’s Project URL and publishable key. Supabase publishable keys are designed for browser apps; database access still depends on Row Level Security policies. The ignored local `.env` keeps these settings out of source control. To save enquiries and enable secure accounts:

1. Use AMC’s existing Supabase project. The starter migration is in `supabase/migrations/202612260001_initial_schema.sql`.
2. Copy `.env.example` to `.env` if running locally. Its public URL and publishable key are already set for AMC.
3. Keep secret keys private. Never put service-role or payment secret keys in variables beginning with `PUBLIC_`. Add the URL and publishable key to Vercel before deployment so the browser app can connect.
4. In Supabase, open **Authentication → Sign In / Providers → Google**. Enable Google. Its callback URL for this project should be `https://dwmmayyzbweijvwutcoh.supabase.co/auth/v1/callback`.
5. In Google Cloud Console, create or open a **Web application** OAuth client. Add `http://localhost:4321` under **Authorized JavaScript origins**. Add the Supabase callback URL above under **Authorized redirect URIs**. If the Google consent screen is in Testing mode, add the Google account you’ll use as a test user.
6. Copy Google’s **Client ID** and **Client Secret** into the Google provider fields in Supabase, then save. Do not put the Google client secret in this code project or send it in chat.
7. In Supabase, open **Authentication → URL Configuration**. Set the temporary **Site URL** to `http://localhost:4321`; add `http://localhost:4321/portal` to **Redirect URLs**. The site uses that `/portal` address after login. When AMC has a live domain, add its exact `/portal` address and change the Site URL to the live site.
8. After creating the AMC admin account, promote it from the Supabase SQL Editor by replacing the email below with the actual admin email:

   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'admin@example.com');
   ```

## Current implementation

- The public website, registration page, shop, resources page and student portal screen are included.
- Enquiries open a WhatsApp draft and save to Supabase when the Supabase URL and public key are configured.
- Google sign-in is wired to Supabase OAuth and needs the Google provider and callback URL configured in Supabase.
- Product cards currently start WhatsApp enquiries. Cart checkout, Paystack and order management need AMC's Paystack account and server configuration.
- Student records, tutor tools, parent access and admin workflows need account roles, Supabase storage and their dashboard screens connected in the next phase.

## Build phases

1. Public website and registration enquiries.
2. Product catalog, cart, order management and Paystack checkout.
3. Google sign-in, student/parent/tutor portal, lesson management, resources and admin dashboard.
4. Email notifications, quality review, deployment and production configuration.
