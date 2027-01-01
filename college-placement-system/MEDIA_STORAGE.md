# Media storage

Student profile photos, profile covers, community post images, and achievement images are uploaded by the authenticated backend to Cloudinary as authenticated image assets. Cloudinary credentials stay on the backend; do not add them to frontend environment files. The backend retrieves optimized Cloudinary images and streams them only after the existing API access checks pass, so private asset URLs are not sent to the browser.

Image endpoints used by the application:

- `POST /api/students/me/profile-photo` uploads the current student's profile photo.
- `POST /api/students/me/cover-photo` uploads and activates the current student's profile cover.
- `POST /api/community/media/upload` stages an image for a community post.
- `POST /api/community/students/me/achievements/media` stages an image for an achievement.

The post and achievement image endpoints return a temporary media key. The key can only be attached by its uploading student; unclaimed staged assets are removed after 24 hours. Cover and achievement images are served through authenticated backend routes that enforce profile and content visibility. Replaced/deleted cover and achievement assets are removed by the daily cleanup job.

Certificate and campus-notice attachments use the same backend-controlled Cloudinary storage, with their metadata stored separately from community media in the Flyway `V5` migration:

- Students upload a certificate file through `POST /api/certificates/media`, then submit its returned `mediaId` with `POST /api/certificates`. Existing certificate URLs remain supported.
- Administrators and coordinators upload one notice attachment through `POST /api/news/media`, then include its returned `mediaId` with `POST /api/news`.
- Attachments are delivered only through authenticated `GET /api/certificates/{id}/media` and `GET /api/news/{id}/media` routes, using the same existing read roles as their parent records.

These attachment endpoints accept JPEG, PNG, WebP, PDF, MP4, or WebM, enforce file-extension/content checks, and limit each upload to 5 MiB. Video is limited to MP4/WebM; other media types are not accepted. Unattached uploads are cleaned up after 24 hours, and deleting a certificate or notice removes its Cloudinary asset. Upload authorization remains student-only for certificates and admin/coordinator-only for notices.

Set these backend environment variables to enable uploads:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

The backend rejects unsupported extensions/content types, invalid image signatures, files over the configured category size, and images exceeding the configured dimensions/pixel count. Defaults are 5 MiB for post images, 2 MiB for profile photos, 8,000 pixels per dimension, 24 million pixels, and 20 uploads per user per hour. These settings can be overridden through the corresponding `community.media.*` backend properties.

Cloudinary Free has a limited monthly credit allowance. It is not unlimited storage or bandwidth, and account billing settings determine whether usage can incur charges. The application does not enable a paid plan or upgrade. If the free allowance is exhausted, uploads fail with a service-unavailable response until usage resets or the account owner changes the plan.

Administrators can inspect Cloudinary's account usage through `GET /api/admin/media/cloudinary-usage`. The endpoint requires the existing admin role and returns only Cloudinary usage fields; it does not expose credentials.

For a local backend run, enter credentials into the current PowerShell process instead of putting them in source files or chat. The Cloudinary secret is prompted as a secure string and is never printed:

```powershell
$env:CLOUDINARY_CLOUD_NAME = Read-Host "Cloudinary cloud name"
$env:CLOUDINARY_API_KEY = Read-Host "Cloudinary API key"
$secret = Read-Host "Cloudinary API secret" -AsSecureString
$secretPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try {
    $env:CLOUDINARY_API_SECRET = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($secretPointer)
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($secretPointer)
}
Set-Location "C:\path\to\placement-portal\college-placement-system"
mvn spring-boot:run
```

Set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` in the same process for a non-production MySQL database. The current process environment is not persistent; close the terminal after testing. Do not echo environment variables or commit credentials. `GET /api/community/media/storage-status` reports only whether the provider is configured and which variable names are missing.

## Existing local media migration

Migration is opt-in and covers existing local post images and profile photos. Back up the database and local `uploads/community` directory first, configure Cloudinary credentials and a non-production database in the backend environment, then set `COMMUNITY_MEDIA_MIGRATION_ENABLED=true` and start the backend. Each startup retries records still marked as local, records failures for retry, verifies the Cloudinary upload response, and updates the existing metadata rows without changing their IDs or post/profile associations. Source files are never removed by this migration. Turn the setting back off after migration; leave the originals in place until separately verified and backed up. Existing cover URLs and achievement URLs are not local-file migration inputs; new cover and achievement image uploads go directly to Cloudinary.

Existing R2 references retain legacy retrieval/deletion support; new uploads never go to R2 or the application server. Remove legacy R2 credentials/code only after confirming no database rows or deployment still rely on them.
