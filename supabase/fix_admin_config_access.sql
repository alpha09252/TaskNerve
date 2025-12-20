-- Allow System Admin to allow INSERT/UPDATE on tenant_config
DROP POLICY IF EXISTS "System Admin sees all configs" ON public.tenant_config;

CREATE POLICY "System Admin manages all configs" ON public.tenant_config
FOR ALL
TO authenticated
USING (public.get_my_role() = 'ADMIN')
WITH CHECK (public.get_my_role() = 'ADMIN');
