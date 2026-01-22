DO $$
DECLARE
    i INTEGER;
    new_user_id UUID;
    v_branch_id UUID;
    general_ward_id UUID;
    room_id UUID;
BEGIN
    -- 1. Ensure a Branch Exists
    INSERT INTO public.branches (name, code, city) 
    VALUES ('CareConnect Main', 'HQ', 'Mumbai')
    ON CONFLICT (code) DO NOTHING;

    SELECT b.id
    INTO v_branch_id
    FROM public.branches AS b
    WHERE b.code = 'HQ';

    IF v_branch_id IS NULL THEN
        RAISE EXCEPTION 'Branch HQ could not be resolved';
    END IF;

    -- 2. Create Wards
    INSERT INTO public.wards (name, type, branch_id) VALUES 
        ('General Ward', 'general', v_branch_id),
        ('Private Ward', 'private', v_branch_id),
        ('ICU', 'icu', v_branch_id)
    ON CONFLICT DO NOTHING;

    -- Resolve General Ward ID
    SELECT w.id
    INTO general_ward_id
    FROM public.wards AS w
    WHERE w.type = 'general'
      AND w.branch_id = v_branch_id
    LIMIT 1;

    IF general_ward_id IS NULL THEN
        RAISE EXCEPTION 'General ward not found for branch %', v_branch_id;
    END IF;

    -- Create one room
    INSERT INTO public.rooms (ward_id, room_number, branch_id)
    SELECT
        general_ward_id,
        'G-001',
        v_branch_id
    WHERE NOT EXISTS (
        SELECT 1
        FROM public.rooms r
        WHERE r.room_number = 'G-001'
          AND r.branch_id = v_branch_id
    );

    -- Resolve room
    SELECT r.id
    INTO room_id
    FROM public.rooms AS r
    WHERE r.room_number = 'G-001'
      AND r.branch_id = v_branch_id
    LIMIT 1;

    IF room_id IS NULL THEN
        RAISE EXCEPTION 'Room G-001 could not be resolved';
    END IF;

    -- Insert 1000 beds
    INSERT INTO public.beds (room_id, bed_number, branch_id, public_id)
    SELECT
        room_id,
        'BED-' || s.a,
        v_branch_id,
        s.a
    FROM generate_series(1, 1000) AS s(a)
    ON CONFLICT (public_id) DO NOTHING;

END $$;
