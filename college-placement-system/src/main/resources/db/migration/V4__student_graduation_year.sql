-- Existing records remain NULL until their verified graduation year is entered.
ALTER TABLE student_profiles
    ADD COLUMN graduation_year SMALLINT NULL;
