-- Update the existing user's profile to be super admin
UPDATE public.profiles 
SET 
  full_name = 'Ajay Kumar Kolli',
  phone = '99898768401',
  company = 'Affix',
  role = 'super_admin'
WHERE email = 'aj@affix.co.in' OR user_id = (SELECT id FROM auth.users WHERE email = 'aj@affix.co.in');