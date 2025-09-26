import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = "https://cxirjpbajarsqmdvyatl.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN4aXJqcGJhamFyc3FtZHZ5YXRsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMTI5NTUsImV4cCI6MjA3MzU4ODk1NX0.hf-9LyPBD11dzf4E3ii-V7wwa6dJwzt8zQ70yJiOWBw";

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});

// Data Management Helpers
const TABLES = [
  'assets',
  'waybills',
  'waybill_items',
  'return_bills',
  'return_items',
  'sites',
  'employees',
  'quick_checkouts',
  'site_transactions',
  'company_settings'
] as const;

export const deleteAllData = async (): Promise<void> => {
  for (const table of TABLES) {
    try {
      const { error } = await supabase
        .from(table as any)
        .delete()
        .neq('id', 'nonexistent'); // Delete all rows

      if (error) {
        console.warn(`Skipping delete for ${table} (table may not exist):`, error);
        continue;
      }
    } catch (err) {
      console.warn(`Error accessing ${table} for deletion, skipping:`, err);
    }
  }
};

export const backupAllData = async (): Promise<any> => {
  const backup: any = {};

  for (const table of TABLES) {
    try {
      const { data, error } = await supabase
        .from(table as any)
        .select('*');

      if (error) {
        console.warn(`Skipping backup for ${table} (table may not exist):`, error);
        backup[table] = [];
        continue;
      }

      // Serialize Dates to ISO strings
      backup[table] = data?.map(row => {
        const serializedRow = Object.assign({}, row);
        Object.keys(serializedRow).forEach(key => {
          if (serializedRow[key] instanceof Date) {
            serializedRow[key] = serializedRow[key].toISOString();
          }
        });
        return serializedRow;
      }) || [];
    } catch (err) {
      console.warn(`Error accessing ${table}, skipping:`, err);
      backup[table] = [];
    }
  }

  return backup;
};

export const restoreFromJson = async (data: any): Promise<void> => {
  for (const [table, rows] of Object.entries(data)) {
    if (!TABLES.includes(table as any)) {
      console.warn(`Skipping unknown table: ${table}`);
      continue;
    }

    if (Array.isArray(rows) && rows.length > 0) {
      // Parse ISO strings back to Dates
      const parsedRows = rows.map((row: any) => {
        const parsedRow = Object.assign({}, row);
        Object.keys(parsedRow).forEach(key => {
          if (typeof parsedRow[key] === 'string' && !isNaN(Date.parse(parsedRow[key]))) {
            parsedRow[key] = new Date(parsedRow[key]);
          }
        });
        return parsedRow;
      });

      // Upsert to handle potential ID conflicts
      const { error } = await supabase
        .from(table as any)
        .upsert(parsedRows, { ignoreDuplicates: true });

      if (error) {
        console.error(`Error restoring ${table}:`, error);
        throw error;
      }
    }
  }
};
