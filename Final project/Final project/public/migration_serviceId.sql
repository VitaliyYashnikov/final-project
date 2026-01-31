-- Migration: Replace notes column with serviceId in meetings table
-- Run this script on your existing database to update the schema

-- Step 1: Add serviceId column
ALTER TABLE meetings ADD COLUMN serviceId INT(35) DEFAULT NULL AFTER status;

-- Step 2: Add foreign key constraint (optional, for data integrity)
ALTER TABLE meetings ADD CONSTRAINT fk_meetings_services 
    FOREIGN KEY (serviceId) REFERENCES services(serviceId) 
    ON DELETE SET NULL 
    ON UPDATE CASCADE;

-- Step 3: Drop notes column
ALTER TABLE meetings DROP COLUMN notes;

-- Verify the changes
DESCRIBE meetings;
