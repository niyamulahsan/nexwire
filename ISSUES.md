আপনার nexwire ফ্রেমওয়ার্কের মূল রিপোজিটরিতে PostgreSQL RLS (Row-Level Security) যুক্ত করার একটি ক্লিন ও প্রডাকশন-রেডি নকশা:

১. ডাটাবেস হেল্পার (withTenant)

ফ্রেমওয়ার্কের ডাটাবেস লেয়ারে (যেমন src/framework/database/tenant.ts) একটি হেল্পার যোগ করুন এবং @/framework/facade.js দিয়ে এক্সপোর্ট করুন:

ts
import { sql } from "drizzle-orm";
import { db } from "./connection.js";
export async function withTenant<T>(
  tenantId: number | string,
  fn: (tx: any) => Promise<T>
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT set_config('app.current_tenant_id', ${String(tenantId)}, true)`
    );
    return fn(tx);
  });
}
set_config(..., true) মানে SET LOCAL — এটি শুধু ওই ট্রানজ্যাকশনের ভেতরেই কার্যকর থাকে। ট্রানজ্যাকশন শেষ হলে বা কানেকশন পুলে ফিরে গেলে স্বয়ংক্রিয়ভাবে রিসেট হয়ে যায়, তাই এক টেনেন্টের ডেটা অন্য টেনেন্টে লিক হওয়ার ঝুঁকি নেই।
২. সুপারঅ্যাডমিন / বাইপাস হেল্পার (withBypassTenant)

গ্লোবাল রিপোর্ট, ক্রন জব বা সুপারঅ্যাডমিন অপারেশনের জন্য:

ts
export async function withBypassTenant<T>(fn: (tx: any) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT set_config('app.bypass_rls', 'on', true)`);
    return fn(tx);
  });
}
৩. PostgreSQL পলিসি টেমপ্লেট (মাইগ্রেশনে)

টেনেন্ট-ভিত্তিক প্রতিটি টেবিলে (যেমন students, audit_logs, fee_payments):

sql
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE students FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_students ON students
  USING (
    current_setting('app.bypass_rls', true) = 'on'
    OR institution_id = NULLIF(current_setting('app.current_tenant_id', true), '')::int
  )
  WITH CHECK (
    current_setting('app.bypass_rls', true) = 'on'
    OR institution_id = NULLIF(current_setting('app.current_tenant_id', true), '')::int
  );
FORCE ROW LEVEL SECURITY দিলে টেবিলের মালিক (owner) নিজেও RLS বাইপাস করতে পারবে না।
৪. কনফিগ ও নিরাপত্তার শর্ত
অ্যাপের জন্য PostgreSQL-এ নন-সুপারইউজার (NOBYPASSRLS) রোল ব্যবহার করতে হবে — কারণ PostgreSQL-এ SUPERUSER সবসময় RLS বাইপাস করে।
.env-এ একটি ফ্ল্যাগ রাখা ভালো: DB_RLS_ENABLED=true|false (যাতে SQLite/ডেভ বা সিঙ্গল-টেনেন্ট অ্যাপে বন্ধ রাখা যায়)।
৫. সার্ভিস লেভেলে ব্যবহার
ts
// আগে:
const rows = await db.select().from(students).where(eq(students.institutionId, tenantId));
// পরে (RLS চালু থাকলে):
const rows = await withTenant(tenantId, (tx) => tx.select().from(students));

এতে কোনো ডেভেলপার ভুল করে WHERE institution_id = ... লিখতে ভুলে গেলেও ডাটাবেস নিজেই অন্য টেনেন্টের রো আটকে দেবে।