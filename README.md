# Amani Pastry

Run npm ci and npm run dev. Set NEXT_PUBLIC_WHATSAPP_NUMBER to the store number including country code. Without it WhatsApp asks the buyer to select a contact.

## /admin

Native Next.js editor inspired by Wagtail. Without Redis credentials, changes are local to the current browser. Local edits do not automatically publish. No customer information is stored in Redis.

For shared publishing, configure server-only environment variables in Vercel and redeploy:
* UPSTASH_REDIS_REST_URL
* UPSTASH_REDIS_REST_TOKEN (write access, dedicated database)
* AMANI_ADMIN_KEY (generate a random secret using openssl rand -hex 32)

Use a separate Redis database for previews. Never commit secrets. Sign in at /admin using AMANI_ADMIN_KEY. The key stays in component memory until logout or navigation. Rotate it by changing the server variable and redeploying. Use HTTPS. This is a single-editor system.

The editor stores menu and event data under amani:catalog:v1 with optimistic concurrency. A stale editor must reload. New entries default to inactive. Activate them before publishing. Enter prices in whole rupiah. Photos can use an existing brownie or a public HTTPS image URL. Product order and scheduled theme priority follow the list. Date ranges include both endpoints in Asia/Jakarta. Annual ranges ignore year and can span New Year. Update movable holidays each year. The 2027 campaign windows are merchandising suggestions based on the Indonesian SKB calendar, subject to official confirmation. No automatic discounts.

Button and InputField adapt Figma SDS under FIGMA-LICENSE.txt.
