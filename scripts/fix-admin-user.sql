-- First, get the ID of the existing auth user with email admin@taureau.com
DO $$
DECLARE
    auth_user_id UUID;
BEGIN
    -- Get the ID of the existing auth user
    SELECT id INTO auth_user_id FROM auth.users WHERE email = 'admin@taureau.com';
    
    IF auth_user_id IS NULL THEN
        RAISE EXCEPTION 'No auth user found with email admin@taureau.com';
    END IF;
    
    -- Delete any existing profile with this email to avoid conflicts
    DELETE FROM public.profiles WHERE email = 'admin@taureau.com';
    
    -- Create a new profile with the correct auth user ID
    INSERT INTO public.profiles (
        id,
        email,
        nom,
        role,
        created_at,
        updated_at
    ) VALUES (
        auth_user_id,
        'admin@taureau.com',
        'Administrateur Taureau',
        'admin',
        NOW(),
        NOW()
    );
    
    RAISE NOTICE 'Admin profile created successfully with ID: %', auth_user_id;
END $$;
