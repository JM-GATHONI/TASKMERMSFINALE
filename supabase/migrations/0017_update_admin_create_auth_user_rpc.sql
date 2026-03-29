-- Function to create a user and assign a role, with RLS considerations
CREATE OR REPLACE FUNCTION public.admin_create_auth_user(
    email TEXT,
    password TEXT,
    user_role public.user_roles_enum,
    user_name TEXT,
    user_phone TEXT,
    user_id_number TEXT,
    user_kra_pin TEXT DEFAULT NULL,
    user_branch TEXT DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
    new_user_id UUID;
    is_admin BOOLEAN;
BEGIN
    -- Check if the current user is a Super Admin
    SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'Super Admin') INTO is_admin;

    IF NOT is_admin AND user_role = 'Super Admin' THEN
        RAISE EXCEPTION 'Only Super Admins can create other Super Admins.';
    END IF;

    -- Create the user in auth.users
    INSERT INTO auth.users (email, password, raw_user_meta_data)
    VALUES (
        email,
        password,
        jsonb_build_object(
            'name', user_name,
            'phone', user_phone,
            'id_number', user_id_number,
            'kra_pin', user_kra_pin,
            'branch', user_branch,
            'role', user_role
        )
    ) RETURNING id INTO new_user_id;

    -- Insert into public.profiles
    INSERT INTO public.profiles (id, name, email, phone, id_number, kra_pin, branch)
    VALUES (new_user_id, user_name, email, user_phone, user_id_number, user_kra_pin, user_branch);

    -- Insert into public.user_roles
    INSERT INTO public.user_roles (user_id, role)
    VALUES (new_user_id, user_role);

    -- Insert into specific tables based on role
    IF user_role = 'Field Agent' THEN
        INSERT INTO public.field_agents (id, created_by, name, email, phone, branch, status)
        VALUES (new_user_id, auth.uid(), user_name, email, user_phone, user_branch, 'Active');
    ELSIF user_role = 'Contractor' THEN
        INSERT INTO public.contractors (id, created_by, name, email, phone, status)
        VALUES (new_user_id, auth.uid(), user_name, email, user_phone, 'Active');
    ELSIF user_role = 'Caretaker' THEN
        INSERT INTO public.caretakers (id, created_by, name, email, phone, branch, status)
        VALUES (new_user_id, auth.uid(), user_name, email, user_phone, user_branch, 'Active');
    ELSIF user_role = 'Tenant' THEN
        INSERT INTO public.tenants (id, name, email, phone, id_number, kra_pin, status)
        VALUES (new_user_id, user_name, email, user_phone, user_id_number, user_kra_pin, 'Pending');
    ELSIF user_role = 'Landlord' THEN
        INSERT INTO public.landlords (id, name, email, phone, id_number, kra_pin, status)
        VALUES (new_user_id, user_name, email, user_phone, user_id_number, user_kra_pin, 'Active');
    ELSIF user_role = 'Super Admin' OR user_role = 'Branch Manager' OR user_role = 'Accountant' THEN
        INSERT INTO public.staff_profiles (id, name, email, phone, role, branch, status)
        VALUES (new_user_id, user_name, email, user_phone, user_role, user_branch, 'Active');
    END IF;

    RETURN new_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION public.admin_create_auth_user(
    TEXT, TEXT, public.user_roles_enum, TEXT, TEXT, TEXT, TEXT, TEXT
) TO authenticated;

-- Update the user_roles_enum to include new roles if not already present
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_roles_enum') THEN
        CREATE TYPE public.user_roles_enum AS ENUM (
            'Super Admin',
            'Branch Manager',
            'Field Agent',
            'Accountant',
            'Caretaker',
            'Landlord',
            'Tenant',
            'Contractor',
            'Affiliate',
            'Investor'
        );
    END IF;
END
$$;

-- Add new roles to the enum if they don't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_roles_enum') AND enumlabel = 'Contractor') THEN
        ALTER TYPE public.user_roles_enum ADD VALUE 'Contractor';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_roles_enum') AND enumlabel = 'Affiliate') THEN
        ALTER TYPE public.user_roles_enum ADD VALUE 'Affiliate';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_roles_enum') AND enumlabel = 'Investor') THEN
        ALTER TYPE public.user_roles_enum ADD VALUE 'Investor';
    END IF;
END
$$;
