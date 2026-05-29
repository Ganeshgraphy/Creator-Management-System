-- Remove foreign key constraint if it exists
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_user_id_fkey;

-- Insert super admin profile directly using a generated UUID
INSERT INTO public.profiles (user_id, full_name, email, phone, role, company)
VALUES (
  (SELECT id FROM public.auth_users WHERE email = 'aj@affix.co.in'),
  'Ajay Kumar Kolli',
  'aj@affix.co.in', 
  '9989769401',
  'super_admin',
  'Affix'
) ON CONFLICT (user_id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  email = EXCLUDED.email,
  phone = EXCLUDED.phone,
  role = EXCLUDED.role,
  company = EXCLUDED.company;