# Zamari Fits API

Install dependencies
```sh
bun install
```

Run locally
```sh
bun run dev
```

## Cloudinary product photos

Configure these variables in the server environment. Keep the API secret on the server.

```dotenv
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
# Optional signed upload preset
CLOUDINARY_UPLOAD_PRESET=
```

The product and customer request forms request an upload signature from the API and
uploads each image directly to Cloudinary. If a preset is supplied, use a signed
upload preset in the same Cloudinary product environment. The cloud name and
preset can be reused from the previous client configuration. The API key and
secret are available in the Cloudinary console.

Restart the API after changing its environment. Set the client API URL for the
target deployment before building the Next.js client. Verify by uploading a
photo in each form and saving the product or request.

Use the **Cloud name** shown in the Cloudinary Console dashboard for
`CLOUDINARY_CLOUD_NAME`. A collection named `zamari-fits` is a separate
organization of assets. Uploads do not automatically join that collection.
Existing images can be added to a product by copying their delivery URL from
Cloudinary and pasting it into the image link field.

To test the configured credentials and upload a temporary image, run
`bun scripts/cloudinary-smoke.ts` from the server directory. The script removes
the test image after a successful upload.
