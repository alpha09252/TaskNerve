-- Migration: Auto-create user profiles on signup
-- This ensures every new user gets a profile with default role and tenant

-- First, get a default tenant ID (assuming 'Alpha Corp' from seed)
-- You may need to adjust this based on your tenants table

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    default_tenant_id UUID;
BEGIN
    -- Get the ID of the default tenant (e.g., 'Alpha Corp')
    SELECT id INTO default_tenant_id FROM public.tenants WHERE name = 'Alpha Corp' LIMIT 1;

    -- If no default tenant, you can set a fallback or raise an error
    IF default_tenant_id IS NULL THEN
        RAISE EXCEPTION 'Default tenant not found. Please create tenants first.';
    END IF;

    -- Insert the new profile
    INSERT INTO public.user_profiles (id, tenant_id, role)
    VALUES (NEW.id, default_tenant_id, 'TEAM_MEMBER');

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Optional: Add a comment
COMMENT ON FUNCTION public.handle_new_user() IS 'Automatically creates a user profile when a new user signs up';