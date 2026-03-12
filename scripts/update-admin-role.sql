-- Update the profile to have the admin role
UPDATE public.profiles 
SET role = 'admin' 
WHERE id = 'f74465ae-5f9f-4bd8-83d2-adda1632fcee';

-- Verify the update
SELECT id, email, nom, role FROM public.profiles 
WHERE id = 'f74465ae-5f9f-4bd8-83d2-adda1632fcee';
