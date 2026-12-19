# AiN contact endpoint

The static contact page uses Cloud Run when the build sets
`NEXT_PUBLIC_CONTACT_ENDPOINT` to the service URL ending in `/contact`.
Builds without that variable use the existing Google Form during the rollout.

The Cloud Run service runs as `ain-contact-form@website-419609.iam.gserviceaccount.com`
and reads `AIN_TURNSTILE_SECRET` from Secret Manager. Create a separate
`ain-contact-sheet-writer` service account in the same project and share the
private submissions sheet with it as Editor. On the writer account, grant the
runtime account **Service Account Token Creator**. The IAM Service Account
Credentials API must be enabled. This lets Cloud Run obtain a short-lived
Sheets-scoped token without a service-account key or self-impersonation.

Add this header row to the `Messages` tab:

```text
Timestamp | Name | Email | Subject | Message
```

From a checkout containing this directory, deploy with a Google Cloud CLI
identity authorized to deploy the service and attach the runtime account:

```sh
gcloud run deploy ain-contact-form \
  --project=website-419609 \
  --region=northamerica-northeast1 \
  --source=services/contact \
  --service-account=ain-contact-form@website-419609.iam.gserviceaccount.com \
  --allow-unauthenticated \
  --set-secrets=AIN_TURNSTILE_SECRET=AIN_TURNSTILE_SECRET:latest \
  --set-env-vars=AIN_CONTACT_SHEET_ID=1TGiy073oW2unqwYPQ6qFsUwR16HPsDffhT8Tea10xPM,AIN_CONTACT_WRITER=ain-contact-sheet-writer@website-419609.iam.gserviceaccount.com \
  --max-instances=2
```

The staging workflow defaults to the deployed service URL. Set GitHub's
repository variable `AIN_STAGING_CONTACT_ENDPOINT` if the service URL changes.
Run the staging workflow, submit a labeled test
message, and confirm it appears in `Messages`. Check that the endpoint rejects
a submission without a valid token.

After staging passes, set `AIN_PRODUCTION_CONTACT_ENDPOINT` to the same URL and
release the production build. Close the old Google Form after the production
contact page passes the same end-to-end check.
