import { supabase } from "@/integrations/supabase/client";

export type AuditAction = 'create' | 'update' | 'delete' | 'view' | 'login' | 'logout';

interface AuditLogEntry {
    action: AuditAction;
    table_name: string;
    record_id?: string;
    record_id_text?: string;
    old_values?: Record<string, any>;
    new_values?: Record<string, any>;
}

export const auditService = {
    async log(entry: AuditLogEntry) {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                console.warn('Cannot log audit: user not authenticated');
                return;
            }

            // Get user's branch_id
            const { data: profile } = await supabase
                .from('profiles')
                .select('branch_id')
                .eq('id', user.id)
                .single();

            const { error } = await supabase.from('audit_logs').insert({
                user_id: user.id,
                branch_id: profile?.branch_id || null,
                action: entry.action,
                table_name: entry.table_name,
                record_id: entry.record_id ? entry.record_id : null,
                record_id_text: entry.record_id_text || entry.record_id || null,
                old_values: entry.old_values || null,
                new_values: entry.new_values || null,
            });

            if (error) {
                console.error("Failed to write audit log:", error);
            }
        } catch (err) {
            console.error("Audit logging error:", err);
        }
    },

    // Helper for common audit scenarios
    async logCreate(tableName: string, recordId: string, data: Record<string, any>) {
        return this.log({
            action: 'create',
            table_name: tableName,
            record_id: recordId,
            new_values: data,
        });
    },

    async logUpdate(tableName: string, recordId: string, oldData: Record<string, any>, newData: Record<string, any>) {
        return this.log({
            action: 'update',
            table_name: tableName,
            record_id: recordId,
            old_values: oldData,
            new_values: newData,
        });
    },

    async logDelete(tableName: string, recordId: string, data: Record<string, any>) {
        return this.log({
            action: 'delete',
            table_name: tableName,
            record_id: recordId,
            old_values: data,
        });
    },
};
