-- Bezugsquelle ist optional (Formular: «Details»)
alter table public.products alter column source_type drop not null;
alter table public.products alter column source_type drop default;
