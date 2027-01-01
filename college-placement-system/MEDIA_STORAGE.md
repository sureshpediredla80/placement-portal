# Media storage

New student profile photos and community post images are uploaded by the authenticated backend to Cloudinary as authenticated image assets. Cloudinary credentials stay on the backend; do not add them to frontend environment files. The backend retrieves optimized Cloudinary images and streams them only after the existing API access checks pass, so private asset URLs are not sent to the browser.

Set these backend environment variables to enable uploads:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

The backend rejects unsupported extensions/content types, invalid image signatures, files over the configured category size, and images exceeding the configured dimensions/pixel count. Defaults are 5 MiB for post images, 2 MiB for profile photos, 8,000 pixels per dimension, 24 million pixels, and 20 uploads per user per hour. These settings can be overridden through the corresponding `community.media.*` backend properties.

Cloudinary Free has a limited monthly credit allowance. It is not unlimited storage or bandwidth, and account billing settings determine whether usage can incur charges. The application does not enable a paid plan or upgrade. If the free allowance is exhausted, uploads fail with a service-unavailable response until usage resets or the account owner changes the plan.

Administrators can inspect Cloudinary's account usage through `GET /api/admin/media/cloudinary-usage`. The endpoint requires the existing admin role and returns only Cloudinary usage fields; it does not expose credentials.

## Existing local media migration

Migration is opt-in. Back up the database and local `uploads/community` directory first, configure Cloudinary credentials in the backend environment, then set `COMMUNITY_MEDIA_MIGRATION_ENABLED=true` and start the backend. Each startup retries records still marked as local, records failures for retry, verifies the Cloudinary upload response, and updates the existing metadata rows without changing their IDs or post/profile associations. Source files are never removed by this migration. Turn the setting back off after migration; leave the originals in place until separately verified and backed up.

Existing R2 references retain legacy retrieval/deletion support; new uploads never go to R2 or the application server. Remove legacy R2 credentials/code only after confirming no database rows or deployment still rely on them.
