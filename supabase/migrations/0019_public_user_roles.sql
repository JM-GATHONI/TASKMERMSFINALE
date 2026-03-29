-- supabase/migrations/0019_public_user_roles.sql
CREATE TABLE public.user_roles (
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    PRIMARY KEY (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "User can view their own roles." ON public.user_roles
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Super Admin can manage all user roles." ON public.user_roles
FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'Super Admin'));

-- Allow staff to update roles of users they manage (e.g., Branch Manager for tenants/field agents in their branch)
CREATE POLICY "Staff can manage roles of users in their branch." ON public.user_roles
FOR ALL USING (
    EXISTS (
        SELECT 1 FROM public.user_roles ur
        JOIN public.profiles p ON ur.user_id = p.id
        WHERE ur.user_id = auth.uid() AND ur.role IN (
            'Super Admin', 'Branch Manager', 'Accountant'
        ) AND p.branch = (SELECT branch FROM public.profiles WHERE id = user_roles.user_id)
    )
);
