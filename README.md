# ain-website
Arabs in Neuroscience Website



## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Member directory

`/join/` reads a generated public snapshot from `public/member-directory/`.
Run `node scripts/sync-member-directory.mjs` on a private runner before the
static build. The regular dev and build commands have no Google access
requirement. Without a snapshot, Join shows an unavailable state.

The sync runner needs Node.js 20+ and ImageMagick 7 (`magick` with WebP
support). Configure these variables on the runner:

| Variable | Purpose |
| --- | --- |
| `AIN_DIRECTORY_SHEET_ID` | ID of the restricted Google Sheets response spreadsheet |
| `AIN_DIRECTORY_HEADSHOT_FOLDER_ID` | ID of the restricted Drive folder containing the original headshots |
| `AIN_DIRECTORY_TAB` | Response tab name, defaults to `Form Responses 1` |
| `AIN_DIRECTORY_READER_ACCOUNT` | Dedicated Google service account email with Viewer access to both sources |

Enable the Google Sheets, Google Drive, and IAM Service Account Credentials
APIs in the Google Cloud project. For a keyless Google Cloud job, attach a
separate runner identity and grant it `roles/iam.serviceAccountTokenCreator`
on the reader service account only. The script requests a short-lived token
with Sheets and Drive read-only scopes. Keep the two sources restricted.
An approved private runner with equivalent authentication can supply a
short-lived scoped token through `AIN_DIRECTORY_ACCESS_TOKEN`.

The snapshot includes only directory fields. An email is included only when
its public-display answer is Yes. Headshot links must point to raster files
directly inside the configured folder. The script creates resized WebP copies
with metadata stripped, and the site uses the AiN logo when a photo is absent
or unavailable. Source files, Drive URLs, and credentials stay private.

Review the snapshot and verify the Join page before requesting production
approval. Run `npm run build` after a successful sync and include the resulting
`build/member-directory/` in the approved static release. When refreshing a
release, replace the previous directory snapshot and remove obsolete photos
from that prefix so removed headshots stop being served. Use revalidation or
a short cache lifetime for the directory JSON and photos.
