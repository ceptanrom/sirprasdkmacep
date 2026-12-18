ALTER POLICY sipras_media_read ON storage.objects TO authenticated USING (
 bucket_id = 'sipras-media'
 AND (SELECT public.is_dkm_manager((SELECT auth.uid())))
 AND (
  owner_id = (SELECT auth.uid()::text)
  OR EXISTS (SELECT 1 FROM public.inventory i WHERE i.photo_url = storage.objects.name)
  OR EXISTS (SELECT 1 FROM public.settings s WHERE s.logo_url = storage.objects.name)
 )
);