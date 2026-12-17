alter table payment_requests
  add column if not exists recipient_name text;
