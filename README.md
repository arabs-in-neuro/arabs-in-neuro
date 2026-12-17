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

The static build reads the generated public snapshot in `public/member-directory/`
and includes only 12 member profiles per page in the Join HTML and Next.js
navigation data. Subsequent pages use paths such as `/join/page/2/`.
The separate search page includes member names, affiliations, fields, keywords, academic
stages, and contact reasons. Visitors can select multiple stages or contact
reasons. Selecting a result loads its public profile and opens it in a dialog
while preserving the search and filters.
Run `node scripts/sync-member-directory.mjs` on a private runner before the
static build. The regular dev and build commands have no Google access
requirement. Without a snapshot, Join shows an unavailable state.

The sync runner needs Node.js 20+ and ImageMagick (`magick` or `convert` with
WebP support). Configure these variables on the runner:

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

### Staging on GitHub Actions

Set `AIN_DIRECTORY_SHEET_ID`, `AIN_DIRECTORY_HEADSHOT_FOLDER_ID`, and
`AIN_DIRECTORY_READER_ACCOUNT` under **Settings → Secrets and variables →
Actions → Variables**. Set `AIN_DIRECTORY_TAB` there only if the tab was
renamed. With no directory variables, staging builds without a snapshot and
logs a warning. Once configured, a failed sync stops deployment.

In Google Cloud IAM, grant the identity behind the existing staging
`GCP_SA_KEY` secret `roles/iam.serviceAccountTokenCreator` on the directory
reader account only. The workflow uses this grant to obtain a short-lived
read-only Sheets and Drive token. No new key is needed. The reader needs
Viewer access to the restricted sheet and Drive folder. After configuration,
rerun the staging workflow and check that `/join/` shows the member cards.
Production sync is configured separately.

The sync requires the response sheet's `Options` column. Either checkbox
choice, or any other nonempty value there, keeps that response out of all
website files. Other responses with the same email are also excluded. This
does not delete the source response from the private Google Sheet.

The map groups public members by recognizable cities or countries using
offline reference data. It keeps the public member count even when a location
cannot be matched. The public map contains aggregate pins and labels. The
sync never exports the raw residence responses or sends them to a lookup service.
The world outline is from Natural Earth (public domain). The location references
are GeoNames via all-the-cities (CC BY 4.0) and mledoze/countries (ODbL 1.0).

The snapshot includes only directory fields. An email is included only when
its public-display answer is Yes. Headshot links must point to raster files
directly inside the configured folder. The script creates resized WebP copies
with metadata stripped, and the site uses the AiN logo when a photo is absent
or unavailable. Source files, Drive URLs, and credentials stay private.

Review the snapshot and verify the Join page before requesting production
approval. Run `npm run build` after a successful sync and include the resulting
`build/member-directory/` in the approved static release. When refreshing a
release, replace the previous directory snapshot and remove obsolete photos,
numbered pages, and old build-versioned Join navigation files so removed data stops being
served. Use revalidation or a short cache lifetime for Join HTML, its
navigation data, and directory assets.
