CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "meetings"
  ADD CONSTRAINT "meetings_time_order" CHECK ("ends_at" > "starts_at");

ALTER TABLE "meetings"
  ADD CONSTRAINT "meetings_no_overlap"
  EXCLUDE USING gist ("room_id" WITH =, tstzrange("starts_at", "ends_at", '[)') WITH &&)
  WHERE ("status" = 'CONFIRMED');
