-- =============================================
-- MIGRATION: BILLING MODULE
-- Date: 2026-01-21
-- Purpose: Invoices, Items, Payments
-- =============================================

-- Invoices Table
CREATE TABLE IF NOT EXISTS public.billing_invoices (
    id BIGSERIAL PRIMARY KEY,
    patient_id UUID REFERENCES public.patients(id) NOT NULL,
    admission_id BIGINT, -- Optional link to IPD
    opd_id BIGINT, -- Optional link to OPD
    
    invoice_number TEXT UNIQUE,
    invoice_date TIMESTAMPTZ DEFAULT NOW(),
    due_date TIMESTAMPTZ,
    
    subtotal DECIMAL(12,2) DEFAULT 0,
    discount DECIMAL(12,2) DEFAULT 0,
    tax_amount DECIMAL(12,2) DEFAULT 0, -- GST
    total_amount DECIMAL(12,2) DEFAULT 0,
    amount_paid DECIMAL(12,2) DEFAULT 0,
    balance_amount DECIMAL(12,2) GENERATED ALWAYS AS (total_amount - amount_paid) STORED,
    
    status TEXT DEFAULT 'Draft', -- 'Draft', 'Pending', 'Paid', 'Cancelled'
    payment_status TEXT DEFAULT 'Unpaid', -- 'Unpaid', 'Partial', 'Paid'
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Invoice Line Items
CREATE TABLE IF NOT EXISTS public.billing_items (
    id BIGSERIAL PRIMARY KEY,
    invoice_id BIGINT REFERENCES public.billing_invoices(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    quantity DECIMAL(10,2) DEFAULT 1,
    unit_price DECIMAL(12,2) DEFAULT 0,
    total DECIMAL(12,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
    service_type TEXT, -- 'Consultation', 'Lab', 'Pharmacy', 'Bed'
    type_id TEXT -- Reference to specific service ID if needed
);

-- Payments Table (Enhancement to existing if needed, or new)
CREATE TABLE IF NOT EXISTS public.billing_payments (
    id BIGSERIAL PRIMARY KEY,
    invoice_id BIGINT REFERENCES public.billing_invoices(id),
    amount DECIMAL(12,2) NOT NULL,
    payment_mode TEXT, -- 'Cash', 'Card', 'UPI'
    transaction_id TEXT,
    payment_date TIMESTAMPTZ DEFAULT NOW(),
    received_by UUID REFERENCES auth.users(id)
);

-- Trigger to Update Invoice Totals
CREATE OR REPLACE FUNCTION public.calculate_invoice_totals()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.billing_invoices AS bi
    SET subtotal = (SELECT COALESCE(SUM(it.total), 0) FROM public.billing_items AS it WHERE it.invoice_id = NEW.invoice_id),
        total_amount = (SELECT COALESCE(SUM(it.total), 0) FROM public.billing_items AS it WHERE it.invoice_id = NEW.invoice_id) + bi.tax_amount - bi.discount
    WHERE bi.id = NEW.invoice_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_invoice_totals_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.billing_items
FOR EACH ROW
EXECUTE FUNCTION public.calculate_invoice_totals();

-- RLS
ALTER TABLE public.billing_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "billing_view_all" ON public.billing_invoices FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "billing_manage_staff" ON public.billing_invoices FOR ALL TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin', 'accounts', 'reception']::app_role[]));

-- Generate Invoice Number Trigger
CREATE OR REPLACE FUNCTION public.generate_invoice_number()
RETURNS TRIGGER AS $$
BEGIN
    NEW.invoice_number := 'INV-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(NEW.id::TEXT, 6, '0');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_invoice_number
BEFORE INSERT ON public.billing_invoices
FOR EACH ROW
WHEN (NEW.invoice_number IS NULL)
EXECUTE FUNCTION public.generate_invoice_number();
