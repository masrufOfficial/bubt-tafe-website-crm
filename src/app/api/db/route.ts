import { NextResponse } from "next/server";
import { isPostgresConfigured, queryDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!isPostgresConfigured) {
    return NextResponse.json({
      configured: false,
      message: "PostgreSQL DATABASE_URL is not configured in .env.local",
    });
  }

  const { searchParams } = new URL(req.url);
  const table = searchParams.get("table");

  try {
    if (table === "all") {
      const [
        landingRes,
        noticesRes,
        applicationsRes,
        invoicesRes,
        usersRes,
        tasksRes,
        coursesRes,
        workLogsRes,
        certificatesRes,
        attendanceRes,
        leavesRes,
      ] = await Promise.all([
        queryDb("SELECT data FROM public.landing_settings WHERE id = 'global_settings' LIMIT 1").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.notices ORDER BY created_at DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.applications ORDER BY applied_at DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.invoices ORDER BY issued_at DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.users ORDER BY created_at ASC").catch(() => ({ rows: [] })),
        queryDb("SELECT t.*, u.name as assigned_user_name, u.email as assigned_user_email FROM public.tasks t LEFT JOIN public.users u ON t.assigned_to = u.id ORDER BY t.created_at DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.courses ORDER BY created_at ASC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.work_logs ORDER BY submitted_at DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.certificates ORDER BY created_at DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.attendance ORDER BY date DESC").catch(() => ({ rows: [] })),
        queryDb("SELECT * FROM public.leave_requests ORDER BY applied_date DESC").catch(() => ({ rows: [] })),
      ]);

      return NextResponse.json({
        configured: true,
        landingSettings: landingRes.rows[0]?.data || null,
        notices: noticesRes.rows,
        applications: applicationsRes.rows,
        invoices: invoicesRes.rows,
        users: usersRes.rows,
        tasks: tasksRes.rows,
        courses: coursesRes.rows,
        workLogs: workLogsRes.rows,
        certificates: certificatesRes.rows,
        attendance: attendanceRes.rows,
        leaves: leavesRes.rows,
      });
    }

    if (table === "certificates") {
      const certificatesRes = await queryDb(
        "SELECT * FROM public.certificates ORDER BY created_at DESC"
      ).catch(() => ({ rows: [] }));
      return NextResponse.json({
        configured: true,
        data: certificatesRes.rows,
      });
    }

    return NextResponse.json({ configured: true });
  } catch (error: any) {
    console.error("PostgreSQL GET error:", error);
    return NextResponse.json({ configured: true, error: "Database query error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!isPostgresConfigured) {
    return NextResponse.json(
      { success: false, message: "PostgreSQL DATABASE_URL is not configured in .env.local" },
      { status: 400 }
    );
  }

  try {
    const body = await req.json();
    const { action, payload } = body;

    switch (action) {
      case "UPSERT_APPLICATION": {
        const p = payload;
        if (p.id) {
          await queryDb(
            `INSERT INTO public.applications (
              id, application_no, full_name, email, phone, alt_phone, bubt_student_id,
              occupation, institute, comment, nid_or_birth_cert, gender, address,
              course_id, course_name, course_fee, preferred_batch, status, notes, applied_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
            ON CONFLICT (application_no) DO UPDATE SET
              full_name = EXCLUDED.full_name, email = EXCLUDED.email, phone = EXCLUDED.phone,
              alt_phone = EXCLUDED.alt_phone, bubt_student_id = EXCLUDED.bubt_student_id,
              occupation = EXCLUDED.occupation, institute = EXCLUDED.institute, comment = EXCLUDED.comment,
              nid_or_birth_cert = EXCLUDED.nid_or_birth_cert, gender = EXCLUDED.gender, address = EXCLUDED.address,
              course_id = EXCLUDED.course_id, course_name = EXCLUDED.course_name, course_fee = EXCLUDED.course_fee,
              preferred_batch = EXCLUDED.preferred_batch, status = EXCLUDED.status, notes = EXCLUDED.notes`,
            [
              p.id, p.application_no, p.full_name, p.email, p.phone, p.alt_phone, p.bubt_student_id,
              p.occupation, p.institute, p.comment, p.nid_or_birth_cert, p.gender, p.address,
              p.course_id, p.course_name, p.course_fee, p.preferred_batch, p.status, p.notes, p.applied_at,
            ]
          );
        } else {
          await queryDb(
            `INSERT INTO public.applications (
              application_no, full_name, email, phone, alt_phone, bubt_student_id,
              occupation, institute, comment, nid_or_birth_cert, gender, address,
              course_id, course_name, course_fee, preferred_batch, status, notes, applied_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
            ON CONFLICT (application_no) DO UPDATE SET
              full_name = EXCLUDED.full_name, email = EXCLUDED.email, phone = EXCLUDED.phone,
              alt_phone = EXCLUDED.alt_phone, bubt_student_id = EXCLUDED.bubt_student_id,
              occupation = EXCLUDED.occupation, institute = EXCLUDED.institute, comment = EXCLUDED.comment,
              nid_or_birth_cert = EXCLUDED.nid_or_birth_cert, gender = EXCLUDED.gender, address = EXCLUDED.address,
              course_id = EXCLUDED.course_id, course_name = EXCLUDED.course_name, course_fee = EXCLUDED.course_fee,
              preferred_batch = EXCLUDED.preferred_batch, status = EXCLUDED.status, notes = EXCLUDED.notes`,
            [
              p.application_no, p.full_name, p.email, p.phone, p.alt_phone, p.bubt_student_id,
              p.occupation, p.institute, p.comment, p.nid_or_birth_cert, p.gender, p.address,
              p.course_id, p.course_name, p.course_fee, p.preferred_batch, p.status, p.notes, p.applied_at,
            ]
          );
        }
        return NextResponse.json({ success: true });
      }

      case "UPDATE_APPLICATION_STATUS": {
        await queryDb("UPDATE public.applications SET status = $1 WHERE id = $2", [payload.status, payload.id]);
        return NextResponse.json({ success: true });
      }

      case "UPSERT_INVOICE": {
        const p = payload;
        if (p.id) {
          await queryDb(
            `INSERT INTO public.invoices (
              id, invoice_number, application_id, student_name, student_email, student_phone,
              bubt_student_id, course_name, course_fee, discount, net_payable, paid_amount,
              due_amount, payment_method, transaction_id, status, issued_by, issued_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
            ON CONFLICT (invoice_number) DO UPDATE SET
              student_name = EXCLUDED.student_name, student_email = EXCLUDED.student_email,
              student_phone = EXCLUDED.student_phone, bubt_student_id = EXCLUDED.bubt_student_id,
              course_name = EXCLUDED.course_name, course_fee = EXCLUDED.course_fee,
              discount = EXCLUDED.discount, net_payable = EXCLUDED.net_payable,
              paid_amount = EXCLUDED.paid_amount, due_amount = EXCLUDED.due_amount,
              payment_method = EXCLUDED.payment_method, transaction_id = EXCLUDED.transaction_id,
              status = EXCLUDED.status, issued_by = EXCLUDED.issued_by`,
            [
              p.id, p.invoice_number, p.application_id || null, p.student_name, p.student_email, p.student_phone,
              p.bubt_student_id, p.course_name, p.course_fee, p.discount, p.net_payable, p.paid_amount,
              p.due_amount, p.payment_method, p.transaction_id, p.status, p.issued_by, p.issued_at,
            ]
          );
        } else {
          await queryDb(
            `INSERT INTO public.invoices (
              invoice_number, application_id, student_name, student_email, student_phone,
              bubt_student_id, course_name, course_fee, discount, net_payable, paid_amount,
              due_amount, payment_method, transaction_id, status, issued_by, issued_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
            ON CONFLICT (invoice_number) DO UPDATE SET
              student_name = EXCLUDED.student_name, student_email = EXCLUDED.student_email,
              student_phone = EXCLUDED.student_phone, bubt_student_id = EXCLUDED.bubt_student_id,
              course_name = EXCLUDED.course_name, course_fee = EXCLUDED.course_fee,
              discount = EXCLUDED.discount, net_payable = EXCLUDED.net_payable,
              paid_amount = EXCLUDED.paid_amount, due_amount = EXCLUDED.due_amount,
              payment_method = EXCLUDED.payment_method, transaction_id = EXCLUDED.transaction_id,
              status = EXCLUDED.status, issued_by = EXCLUDED.issued_by`,
            [
              p.invoice_number, p.application_id || null, p.student_name, p.student_email, p.student_phone,
              p.bubt_student_id, p.course_name, p.course_fee, p.discount, p.net_payable, p.paid_amount,
              p.due_amount, p.payment_method, p.transaction_id, p.status, p.issued_by, p.issued_at,
            ]
          );
        }
        return NextResponse.json({ success: true });
      }

      case "UPSERT_USER": {
        const p = payload;
        if (p.id) {
          await queryDb(
            `INSERT INTO public.users (
              id, name, email, role, department, phone, pin, avatar, is_active,
              joined_date, position, intern_certificate_id, contribution, starting_date, ending_date
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
            ON CONFLICT (email) DO UPDATE SET
              name = EXCLUDED.name, role = EXCLUDED.role, department = EXCLUDED.department,
              phone = EXCLUDED.phone, pin = EXCLUDED.pin, avatar = EXCLUDED.avatar,
              is_active = EXCLUDED.is_active, position = EXCLUDED.position,
              intern_certificate_id = EXCLUDED.intern_certificate_id, contribution = EXCLUDED.contribution,
              starting_date = EXCLUDED.starting_date, ending_date = EXCLUDED.ending_date`,
            [
              p.id, p.name, p.email, p.role, p.department, p.phone, p.pin, p.avatar, p.is_active,
              p.joined_date, p.position, p.intern_certificate_id, p.contribution, p.starting_date, p.ending_date,
            ]
          );
        } else {
          await queryDb(
            `INSERT INTO public.users (
              name, email, role, department, phone, pin, avatar, is_active,
              joined_date, position, intern_certificate_id, contribution, starting_date, ending_date
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
            ON CONFLICT (email) DO UPDATE SET
              name = EXCLUDED.name, role = EXCLUDED.role, department = EXCLUDED.department,
              phone = EXCLUDED.phone, pin = EXCLUDED.pin, avatar = EXCLUDED.avatar,
              is_active = EXCLUDED.is_active, position = EXCLUDED.position,
              intern_certificate_id = EXCLUDED.intern_certificate_id, contribution = EXCLUDED.contribution,
              starting_date = EXCLUDED.starting_date, ending_date = EXCLUDED.ending_date`,
            [
              p.name, p.email, p.role, p.department, p.phone, p.pin, p.avatar, p.is_active,
              p.joined_date, p.position, p.intern_certificate_id, p.contribution, p.starting_date, p.ending_date,
            ]
          );
        }
        return NextResponse.json({ success: true });
      }

      case "DELETE_USER": {
        await queryDb("DELETE FROM public.users WHERE id = $1", [payload.id]);
        return NextResponse.json({ success: true });
      }

      case "UPSERT_TASK": {
        const p = payload;
        await queryDb(
          `INSERT INTO public.tasks (
            id, title, description, assigned_to, priority, status, due_date, created_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
          ON CONFLICT (id) DO UPDATE SET
            title = EXCLUDED.title, description = EXCLUDED.description,
            assigned_to = EXCLUDED.assigned_to, priority = EXCLUDED.priority,
            status = EXCLUDED.status, due_date = EXCLUDED.due_date`,
          [p.id, p.title, p.description, p.assigned_to || null, p.priority, p.status, p.due_date, p.created_at]
        );
        return NextResponse.json({ success: true });
      }

      case "UPDATE_TASK_STATUS": {
        await queryDb("UPDATE public.tasks SET status = $1 WHERE id = $2", [payload.status, payload.id]);
        return NextResponse.json({ success: true });
      }

      case "DELETE_TASK": {
        await queryDb("DELETE FROM public.tasks WHERE id = $1", [payload.id]);
        return NextResponse.json({ success: true });
      }

      case "UPSERT_COURSE": {
        const p = payload;
        if (p.id) {
          await queryDb(
            `INSERT INTO public.courses (
              id, code, title, category, duration, fees, schedule, seats, enrolled_count, is_active, instructor
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
            ON CONFLICT (code) DO UPDATE SET
              title = EXCLUDED.title, category = EXCLUDED.category, duration = EXCLUDED.duration,
              fees = EXCLUDED.fees, schedule = EXCLUDED.schedule, seats = EXCLUDED.seats,
              enrolled_count = EXCLUDED.enrolled_count, is_active = EXCLUDED.is_active, instructor = EXCLUDED.instructor`,
            [
              p.id, p.code, p.title, p.category, p.duration, p.fees, p.schedule,
              p.seats, p.enrolled_count, p.is_active, p.instructor,
            ]
          );
        } else {
          await queryDb(
            `INSERT INTO public.courses (
              code, title, category, duration, fees, schedule, seats, enrolled_count, is_active, instructor
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
            ON CONFLICT (code) DO UPDATE SET
              title = EXCLUDED.title, category = EXCLUDED.category, duration = EXCLUDED.duration,
              fees = EXCLUDED.fees, schedule = EXCLUDED.schedule, seats = EXCLUDED.seats,
              enrolled_count = EXCLUDED.enrolled_count, is_active = EXCLUDED.is_active, instructor = EXCLUDED.instructor`,
            [
              p.code, p.title, p.category, p.duration, p.fees, p.schedule,
              p.seats, p.enrolled_count, p.is_active, p.instructor,
            ]
          );
        }
        return NextResponse.json({ success: true });
      }

      case "DELETE_COURSE": {
        await queryDb("DELETE FROM public.courses WHERE id = $1", [payload.id]);
        return NextResponse.json({ success: true });
      }

      case "UPSERT_NOTICE": {
        const p = payload;
        await queryDb(
          `INSERT INTO public.notices (
            id, title, description, content, category, date, is_active, is_pinned, link
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
          ON CONFLICT (id) DO UPDATE SET
            title = EXCLUDED.title, description = EXCLUDED.description, content = EXCLUDED.content,
            category = EXCLUDED.category, date = EXCLUDED.date, is_active = EXCLUDED.is_active,
            is_pinned = EXCLUDED.is_pinned, link = EXCLUDED.link`,
          [p.id, p.title, p.description, p.content, p.category, p.date, p.is_active, p.is_pinned, p.link]
        );
        return NextResponse.json({ success: true });
      }

      case "DELETE_NOTICE": {
        await queryDb("DELETE FROM public.notices WHERE id = $1", [payload.id]);
        return NextResponse.json({ success: true });
      }

      case "UPSERT_WORK_LOG": {
        const p = payload;
        await queryDb(
          `INSERT INTO public.work_logs (
            id, intern_id, date, tasks_completed, progress_percentage, blockers,
            time_spent_hours, submitted_at, status, admin_feedback, reviewed_by, reviewed_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
          ON CONFLICT (id) DO UPDATE SET
            tasks_completed = EXCLUDED.tasks_completed, progress_percentage = EXCLUDED.progress_percentage,
            blockers = EXCLUDED.blockers, time_spent_hours = EXCLUDED.time_spent_hours,
            status = EXCLUDED.status, admin_feedback = EXCLUDED.admin_feedback,
            reviewed_by = EXCLUDED.reviewed_by, reviewed_at = EXCLUDED.reviewed_at`,
          [
            p.id, p.intern_id, p.date, p.tasks_completed, p.progress_percentage, p.blockers,
            p.time_spent_hours, p.submitted_at, p.status, p.admin_feedback, p.reviewed_by, p.reviewed_at,
          ]
        );
        return NextResponse.json({ success: true });
      }

      case "DELETE_WORK_LOG": {
        await queryDb("DELETE FROM public.work_logs WHERE id = $1", [payload.id]);
        return NextResponse.json({ success: true });
      }

      case "UPSERT_CERTIFICATE": {
        const p = payload;
        if (p.id) {
          await queryDb(
            `INSERT INTO public.certificates (
              id, certificate_id, student_name, student_email, student_phone, course_name,
              course_duration, starting_date, ending_date, venue, issue_date, status,
              position, contribution, is_intern, department, student_app_id, issued_by, remarks, created_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)
            ON CONFLICT (certificate_id) DO UPDATE SET
              student_name = EXCLUDED.student_name, student_email = EXCLUDED.student_email,
              student_phone = EXCLUDED.student_phone, course_name = EXCLUDED.course_name,
              course_duration = EXCLUDED.course_duration, starting_date = EXCLUDED.starting_date,
              ending_date = EXCLUDED.ending_date, venue = EXCLUDED.venue, issue_date = EXCLUDED.issue_date,
              status = EXCLUDED.status, position = EXCLUDED.position, contribution = EXCLUDED.contribution,
              is_intern = EXCLUDED.is_intern, department = EXCLUDED.department,
              issued_by = EXCLUDED.issued_by, remarks = EXCLUDED.remarks`,
            [
              p.id, p.certificate_id, p.student_name, p.student_email, p.student_phone, p.course_name,
              p.course_duration, p.starting_date, p.ending_date, p.venue, p.issue_date, p.status,
              p.position, p.contribution, p.is_intern, p.department, p.student_app_id || null, p.issued_by, p.remarks, p.created_at,
            ]
          );
        } else {
          await queryDb(
            `INSERT INTO public.certificates (
              certificate_id, student_name, student_email, student_phone, course_name,
              course_duration, starting_date, ending_date, venue, issue_date, status,
              position, contribution, is_intern, department, student_app_id, issued_by, remarks, created_at
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
            ON CONFLICT (certificate_id) DO UPDATE SET
              student_name = EXCLUDED.student_name, student_email = EXCLUDED.student_email,
              student_phone = EXCLUDED.student_phone, course_name = EXCLUDED.course_name,
              course_duration = EXCLUDED.course_duration, starting_date = EXCLUDED.starting_date,
              ending_date = EXCLUDED.ending_date, venue = EXCLUDED.venue, issue_date = EXCLUDED.issue_date,
              status = EXCLUDED.status, position = EXCLUDED.position, contribution = EXCLUDED.contribution,
              is_intern = EXCLUDED.is_intern, department = EXCLUDED.department,
              issued_by = EXCLUDED.issued_by, remarks = EXCLUDED.remarks`,
            [
              p.certificate_id, p.student_name, p.student_email, p.student_phone, p.course_name,
              p.course_duration, p.starting_date, p.ending_date, p.venue, p.issue_date, p.status,
              p.position, p.contribution, p.is_intern, p.department, p.student_app_id || null, p.issued_by, p.remarks, p.created_at,
            ]
          );
        }
        return NextResponse.json({ success: true });
      }

      case "DELETE_CERTIFICATE": {
        await queryDb("DELETE FROM public.certificates WHERE id::text = $1 OR certificate_id = $1", [payload.id]);
        return NextResponse.json({ success: true });
      }

      case "UPSERT_ATTENDANCE": {
        const p = payload;
        await queryDb(
          `INSERT INTO public.attendance (
            id, intern_id, date, check_in_time, check_out_time, working_hours, status, note
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
          ON CONFLICT (intern_id, date) DO UPDATE SET
            check_in_time = EXCLUDED.check_in_time, check_out_time = EXCLUDED.check_out_time,
            working_hours = EXCLUDED.working_hours, status = EXCLUDED.status, note = EXCLUDED.note`,
          [p.id, p.intern_id, p.date, p.check_in_time, p.check_out_time, p.working_hours, p.status, p.note]
        );
        return NextResponse.json({ success: true });
      }

      case "UPSERT_LEAVE_REQUEST": {
        const p = payload;
        await queryDb(
          `INSERT INTO public.leave_requests (
            id, intern_id, leave_type, start_date, end_date, total_days, reason, status, admin_remark, applied_date
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
          ON CONFLICT (id) DO UPDATE SET
            leave_type = EXCLUDED.leave_type, start_date = EXCLUDED.start_date,
            end_date = EXCLUDED.end_date, total_days = EXCLUDED.total_days,
            reason = EXCLUDED.reason, status = EXCLUDED.status, admin_remark = EXCLUDED.admin_remark`,
          [
            p.id, p.intern_id, p.leave_type, p.start_date, p.end_date,
            p.total_days, p.reason, p.status, p.admin_remark, p.applied_date,
          ]
        );
        return NextResponse.json({ success: true });
      }

      case "UPSERT_LANDING_SETTINGS": {
        await queryDb(
          `INSERT INTO public.landing_settings (id, data, updated_at)
           VALUES ('global_settings', $1, $2)
           ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
          [JSON.stringify(payload.data), new Date().toISOString()]
        );
        return NextResponse.json({ success: true });
      }

      case "LOG_CHAT": {
        const { sessionId: existingSessionId, sessionType, sender, messageText, language, visitorInfo } = payload;
        let sessionId = existingSessionId;
        if (!sessionId) {
          const res = await queryDb<{ id: string }>(
            `INSERT INTO public.chat_sessions (session_type, visitor_name, visitor_phone, visitor_email)
             VALUES ($1, $2, $3, $4) RETURNING id`,
            [
              sessionType,
              visitorInfo?.name || (sessionType === "COUNSELOR" ? "Website Visitor" : "CRM Administrator"),
              visitorInfo?.phone || null,
              visitorInfo?.email || null,
            ]
          );
          sessionId = res.rows[0]?.id;
        }
        if (sessionId) {
          await queryDb(
            `INSERT INTO public.chat_messages (session_id, sender, message_text, language, source)
             VALUES ($1, $2, $3, $4, 'gemini')`,
            [sessionId, sender, messageText, language || "EN"]
          );
          await queryDb(
            `UPDATE public.chat_sessions SET last_message_at = $1 WHERE id = $2`,
            [new Date().toISOString(), sessionId]
          );
        }
        return NextResponse.json({ success: true, sessionId });
      }

      default:
        return NextResponse.json({ success: false, message: "Unknown action" }, { status: 400 });
    }
  } catch (error: any) {
    console.error("PostgreSQL POST error:", error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
