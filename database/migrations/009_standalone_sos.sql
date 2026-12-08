-- Allow SOS alerts that are triggered outside an active meetup.
USE socioconnect;

ALTER TABLE sos_alerts
    MODIFY COLUMN meetup_id BIGINT NULL;
