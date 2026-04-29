create table if not exists roles (
  id bigserial primary key,
  code varchar(50) not null unique,
  label varchar(100) not null
);

create table if not exists users (
  id bigserial primary key,
  full_name varchar(150) not null,
  email varchar(180) not null unique,
  password_hash text not null,
  role_id bigint not null references roles(id),
  status varchar(30) not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists alerts (
  id bigserial primary key,
  title varchar(180) not null,
  alert_type varchar(80) not null,
  source varchar(80) not null default 'Ministere',
  description text,
  status varchar(30) not null default 'active',
  starts_at timestamptz,
  ends_at timestamptz,
  location_label varchar(180),
  location_point point,
  created_by bigint references users(id),
  created_at timestamptz not null default now()
);

create table if not exists incident_reports (
  id bigserial primary key,
  report_type varchar(80) not null,
  status varchar(30) not null default 'pending',
  description text,
  location_label varchar(180),
  location_point point,
  reported_by bigint references users(id),
  validated_by bigint references users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists favorite_routes (
  id bigserial primary key,
  user_id bigint not null references users(id) on delete cascade,
  label varchar(120) not null,
  origin_label varchar(180) not null,
  destination_label varchar(180) not null,
  origin_point point,
  destination_point point,
  created_at timestamptz not null default now()
);

create table if not exists route_queries (
  id bigserial primary key,
  user_id bigint references users(id) on delete set null,
  origin_label varchar(180) not null,
  destination_label varchar(180) not null,
  preference varchar(30) not null default 'fastest',
  created_at timestamptz not null default now()
);

create table if not exists audit_logs (
  id bigserial primary key,
  actor_user_id bigint references users(id),
  action varchar(120) not null,
  entity_type varchar(80) not null,
  entity_id varchar(80) not null,
  payload jsonb,
  created_at timestamptz not null default now()
);

insert into roles (code, label)
values
  ('SUPER_ADMIN', 'Super Admin'),
  ('ADMIN', 'Admin'),
  ('ADMIN_MINISTERE', 'Admin Ministere'),
  ('USAGER', 'Usager')
on conflict (code) do nothing;
