-- Create table for caretakers
CREATE TABLE public.caretakers (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    assigned_properties UUID[],
    status TEXT NOT NULL DEFAULT 'Active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS) for caretakers
ALTER TABLE public.caretakers ENABLE ROW LEVEL SECURITY;

-- Policy for authenticated users to read their own caretaker profile
CREATE POLICY "Caretakers can view their own profile." ON public.caretakers
FOR SELECT USING (auth.uid() = id);

-- Policy for authenticated users to update their own caretaker profile
CREATE POLICY "Caretakers can update their own profile." ON public.caretakers
FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Policy for 'Super Admin' to manage all caretaker profiles
CREATE POLICY "Super Admin can manage all caretakers." ON public.caretakers
FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'Super Admin'));

-- Policy for 'Branch Manager' to manage caretakers within their branch
CREATE POLICY "Branch Manager can manage caretakers in their branch." ON public.caretakers
FOR ALL USING (EXISTS (SELECT 1 FROM public.user_roles ur JOIN public.profiles p ON ur.user_id = p.id WHERE ur.user_id = auth.uid() AND ur.role = 'Branch Manager' AND p.branch = caretakers.branch));

-- Policy for 'Field Agent' to view caretakers in their assigned properties
CREATE POLICY "Field Agent can view caretakers in their assigned properties." ON public.caretakers
FOR SELECT USING (EXISTS (SELECT 1 FROM public.field_agents fa WHERE fa.id = auth.uid() AND caretakers.id = ANY(fa.assigned_properties)));

-- Policy for 'Accountant' to view all caretakers for payroll purposes
CREATE POLICY "Accountant can view all caretakers." ON public.caretakers
FOR SELECT USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'Accountant'));
