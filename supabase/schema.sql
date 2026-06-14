-- Cancer Companion App — Supabase schema
-- Run this in the Supabase SQL editor

create extension if not exists "uuid-ossp";

-- Patients
create table if not exists public.patients (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now(),
  name text not null,
  diagnosis text not null,
  stage text,
  date_of_birth date,
  treatment_start date,
  doctor_name text,
  hospital text,
  notes text,
  user_id text not null
);

-- Medications
create table if not exists public.medications (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now(),
  patient_id uuid references public.patients(id) on delete cascade,
  name text not null,
  dosage text not null,
  frequency text not null default 'Once daily',
  start_date date not null,
  end_date date,
  notes text,
  is_active boolean not null default true,
  times_per_day int not null default 1
);

-- Medication dose logs
create table if not exists public.medication_logs (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now(),
  medication_id uuid references public.medications(id) on delete cascade,
  taken_at timestamptz not null,
  taken boolean not null default true,
  notes text
);

-- Resources / links
create table if not exists public.resources (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now(),
  title text not null,
  url text not null,
  description text,
  category text not null default 'General',
  is_pinned boolean not null default false,
  added_by text
);

-- Success stories
create table if not exists public.success_stories (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now(),
  author_name text not null,
  diagnosis text not null,
  story text not null,
  treatment_duration text,
  is_anonymous boolean not null default false,
  approved boolean not null default false,
  user_id text
);

-- Lab results (stores extracted PDF data as JSONB)
create table if not exists public.lab_results (
  id uuid primary key default uuid_generate_v4(),
  created_at timestamptz default now(),
  patient_id uuid references public.patients(id) on delete cascade,
  test_date date not null,
  file_name text,
  extracted_data jsonb not null default '[]',
  notes text
);

-- Enable Realtime on key tables
alter publication supabase_realtime add table public.patients;
alter publication supabase_realtime add table public.medications;
alter publication supabase_realtime add table public.medication_logs;

-- Seed a demo patient so the demo works without auth
insert into public.patients (id, name, diagnosis, user_id)
values ('00000000-0000-0000-0000-000000000001', 'Demo Patient', 'Cancer (Demo)', 'demo-user')
on conflict do nothing;
