-- Function to check if a phone number is unique across profiles, field_agents, contractors, and caretakers
CREATE OR REPLACE FUNCTION public.check_phone_unique(phone_number TEXT) RETURNS BOOLEAN AS $$
BEGIN
    RETURN NOT EXISTS (
        SELECT 1 FROM public.profiles WHERE phone = phone_number
        UNION ALL
        SELECT 1 FROM public.field_agents WHERE phone = phone_number
        UNION ALL
        SELECT 1 FROM public.contractors WHERE phone = phone_number
        UNION ALL
        SELECT 1 FROM public.caretakers WHERE phone = phone_number
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION public.check_phone_unique(TEXT) TO authenticated;
