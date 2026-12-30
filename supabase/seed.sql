-- Local testing only. Do not run this file against a production Supabase project.
-- It creates two demo accounts, one shared circle, and a few tasks and contacts.
-- Demo password for both accounts: password12

create extension if not exists pgcrypto;

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change
) values
  (
    '00000000-0000-0000-0000-000000000000',
    '11111111-1111-4111-8111-111111111111',
    'authenticated',
    'authenticated',
    'priya.demo@example.com',
    crypt('password12', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"display_name":"Priya"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    '22222222-2222-4222-8222-222222222222',
    'authenticated',
    'authenticated',
    'arun.demo@example.com',
    crypt('password12', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"display_name":"Arun"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
  );

insert into auth.identities (
  id,
  user_id,
  identity_data,
  provider,
  provider_id,
  last_sign_in_at,
  created_at,
  updated_at
) values
  (
    gen_random_uuid(),
    '11111111-1111-4111-8111-111111111111',
    '{"sub":"11111111-1111-4111-8111-111111111111","email":"priya.demo@example.com"}',
    'email',
    '11111111-1111-4111-8111-111111111111',
    now(),
    now(),
    now()
  ),
  (
    gen_random_uuid(),
    '22222222-2222-4222-8222-222222222222',
    '{"sub":"22222222-2222-4222-8222-222222222222","email":"arun.demo@example.com"}',
    'email',
    '22222222-2222-4222-8222-222222222222',
    now(),
    now(),
    now()
  );

insert into public.circles (id, name, join_code, created_by)
values (
  '33333333-3333-4333-8333-333333333333',
  'Amma care',
  'CARE23',
  '11111111-1111-4111-8111-111111111111'
);

insert into public.circle_members (circle_id, user_id, role) values
  ('33333333-3333-4333-8333-333333333333', '11111111-1111-4111-8111-111111111111', 'owner'),
  ('33333333-3333-4333-8333-333333333333', '22222222-2222-4222-8222-222222222222', 'member');

insert into public.tasks (circle_id, title, notes, assignee_id, due_date, created_by) values
  (
    '33333333-3333-4333-8333-333333333333',
    'Book cardiology visit',
    'Ask for the earliest morning slot.',
    '11111111-1111-4111-8111-111111111111',
    current_date + 2,
    '11111111-1111-4111-8111-111111111111'
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    'Refill blood pressure tablets',
    null,
    '22222222-2222-4222-8222-222222222222',
    current_date + 5,
    '22222222-2222-4222-8222-222222222222'
  );

insert into public.contacts (circle_id, name, role, phone, notes, created_by) values
  (
    '33333333-3333-4333-8333-333333333333',
    'Dr Mehta',
    'Doctor',
    '9876543210',
    'Clinic is closed on Sundays.',
    '11111111-1111-4111-8111-111111111111'
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    'City Pharmacy',
    'Pharmacy',
    '9123456780',
    'Ask for home delivery.',
    '22222222-2222-4222-8222-222222222222'
  );
