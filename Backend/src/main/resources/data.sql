-- User Data (Password: password)
INSERT INTO user_table (name, email, mobile_number, password)
VALUES
    ('Jayesh Ahir', 'user@voltverse.com', '7069100765', '$2a$10$vI8AAn.7zCXEmaB/90ay6eezYSLZ.XyS1sn.LzBOfzN.Yt.y8rY7G'),
    ('Ashvin Ahir', 'ashvin@voltverse.com', '9157458131', '$2a$10$vI8AAn.7zCXEmaB/90ay6eezYSLZ.XyS1sn.LzBOfzN.Yt.y8rY7G'),
    ('Devan Ahir', 'devan@voltverse.com', '9157505461', '$2a$10$vI8AAn.7zCXEmaB/90ay6eezYSLZ.XyS1sn.LzBOfzN.Yt.y8rY7G');

-- Owner Data (Password: password)
INSERT INTO station_owner (name, email, password, mobile_number)
VALUES
    ('Rajesh Patel', 'owner@voltverse.com', '$2a$10$vI8AAn.7zCXEmaB/90ay6eezYSLZ.XyS1sn.LzBOfzN.Yt.y8rY7G', '9876543210'),
    ('Amit Shah', 'amit@voltverse.com', '$2a$10$vI8AAn.7zCXEmaB/90ay6eezYSLZ.XyS1sn.LzBOfzN.Yt.y8rY7G', '9123456789');

-- Charging Stations
INSERT INTO charging_station (station_name, latitude, longitude, address, city, state, station_owner_station_owner_id, status)
VALUES
    ('City Light EV Fast Charge', 21.1474, 72.7791, 'City Light Road', 'Surat', 'Gujarat', 1, 'ACTIVE'),
    ('Adajan EV Charging Hub', 21.1938, 72.8003, 'Adajan Gam', 'Surat', 'Gujarat', 1, 'ACTIVE'),
    ('Vesu Public EV Station', 21.1396, 72.7702, 'Vesu Main Road', 'Surat', 'Gujarat', 2, 'ACTIVE');

-- Chargers
INSERT INTO charger (charger_type, power_kw, price_per_unit, station_id, connector_type)
VALUES
    ('FAST', 50, 12.0, 1, 'CCS2'),
    ('NORMAL', 22, 8.0, 1, 'TYPE2'),
    ('FAST', 60, 14.0, 2, 'CHAdeMO'),
    ('NORMAL', 30, 9.0, 2, 'TYPE2'),
    ('FAST', 100, 18.0, 3, 'CCS2');

-- Slots
INSERT INTO slot (start_time, end_time, slot_status, charger_charger_id)
VALUES
    -- Slots for Charger 1 (Station 1)
    ('2026-04-27 10:00:00', '2026-04-27 11:00:00', 'BOOKED', 1),
    ('2026-04-27 11:00:00', '2026-04-27 12:00:00', 'BOOKED', 1),
    ('2026-04-27 14:00:00', '2026-04-27 15:00:00', 'BOOKED', 1),
    ('2026-04-27 16:00:00', '2026-04-27 17:00:00', 'BOOKED', 1),
    ('2026-04-27 20:00:00', '2026-04-27 21:00:00', 'AVAILABLE', 1),
    
    -- Slots for Charger 2 (Station 1)
    ('2026-04-27 08:00:00', '2026-04-27 09:00:00', 'BOOKED', 2),
    ('2026-04-27 09:00:00', '2026-04-27 10:00:00', 'AVAILABLE', 2);

-- Bookings for User 1 (Jayesh)
-- INSERT INTO booking (cost, booking_status, slot_slot_id, charger_charger_id, charging_station_station_id, user_user_id)
-- VALUES
--     -- 1. Booked (Future/Current)
--     (12.00, 'CONFIRMED', 1, 1, 1, 1),
--     -- 2. Completed (Past)
--     (15.00, 'COMPLETED', 2, 1, 1, 1),
--     -- 3. Canceled
--     (0.00, 'CANCELLED', 3, 1, 1, 1),
--     -- 4. In Progress
--     (12.00, 'IN_PROGRESS', 4, 1, 1, 1);

-- Notifications for User 1
-- INSERT INTO notification (title, message, is_read, created_at, user_user_id)
-- VALUES
--     ('Charging Slot Reminder \u26A1', 'Your charging slot at City Light EV starts in 30 minutes.', false, NOW(), 1),
--     ('Booking Cancelled \u274C', 'Your booking for the 2:00 PM slot was successfully cancelled.', true, NOW(), 1),
--     ('Session Completed \u2705', 'Your charging session at Adajan Hub is complete. Total: \u20B915.00', false, NOW(), 1);
