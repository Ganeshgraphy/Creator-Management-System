-- Create the super admin user directly in auth.users
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  role,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change
) VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'aj@affix.co.in',
  crypt('123#Affix', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Ajay Kumar Kolli"}',
  false,
  'authenticated',
  '',
  '',
  '',
  ''
);

-- Insert corresponding profile for the super admin
INSERT INTO public.profiles (
  user_id,
  full_name,
  email,
  phone,
  company,
  role
) VALUES (
  (SELECT id FROM auth.users WHERE email = 'aj@affix.co.in'),
  'Ajay Kumar Kolli',
  'aj@affix.co.in',
  '99898768401',
  'Affix',
  'super_admin'
);