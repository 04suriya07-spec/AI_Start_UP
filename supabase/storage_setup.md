# Storage Bucket Setup

Run this in the Supabase dashboard → SQL editor.

## Create Buckets

```sql
-- Private bucket for project files (ZIPs, source code)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-files',
  'product-files',
  false,
  524288000, -- 500MB
  array['application/zip', 'application/x-zip-compressed', 'application/x-rar-compressed', 'application/x-7z-compressed', 'application/gzip', 'application/x-tar']
);

-- Public bucket for thumbnails, screenshots, preview images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-media',
  'product-media',
  true,
  10485760, -- 10MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4']
);
```

## Storage Policies

```sql
-- product-files: authenticated users can upload to their own folder
create policy "Sellers can upload their own files"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'product-files'
  and auth.uid()::text = (string_to_array(name, '/'))[1]
);

-- product-files: service role handles downloads (via signed URLs)
create policy "Service role full access to product-files"
on storage.objects for all
to service_role
using (bucket_id = 'product-files');

-- product-media: authenticated users can upload to their own folder
create policy "Sellers can upload their own media"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'product-media'
  and auth.uid()::text = (string_to_array(name, '/'))[1]
);

-- product-media: public can view
create policy "Public can view product media"
on storage.objects for select
to public
using (bucket_id = 'product-media');
```
