import {
  LandingPageSettings,
  NoticeItem,
  StudentApplication,
  Invoice,
  User,
  InternTask,
  AttendanceRecord,
  Course,
  WorkLog,
  Certificate,
  LeaveRequest,
} from "./types";
import { crmStore, CRMSystemSettings } from "./store";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function ensureUUID(val?: string | null): string {
  if (!val) {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "00000000-0000-4000-8000-" + Math.floor(Math.random() * 1000000000000).toString(16).padStart(12, "0");
  }
  if (UUID_REGEX.test(val)) return val;
  let h = 0;
  for (let i = 0; i < val.length; i++) {
    h = Math.imul(31, h) + val.charCodeAt(i) | 0;
  }
  const hex = Math.abs(h).toString(16).padStart(12, "0").slice(0, 12);
  return `00000000-0000-4000-8000-${hex}`;
}

class GlobalSyncService {
  private broadcastChannel: BroadcastChannel | null = null;
  private subscriberCount: number = 0;
  private activeFetchPromise: Promise<void> | null = null;
  private pendingMutations: Set<Promise<any>> = new Set();
  private lastFetchedAt: number = 0;
  private hasWindowListeners: boolean = false;
  private activeSessions: Record<string, string> = {};

  constructor() {
    crmStore.setCloudSyncHandler((action: string, payload: any) => {
      switch (action) {
        case "ADD_APPLICATION":
        case "UPDATE_APPLICATION":
          this.syncApplicationToCloud(payload);
          break;
        case "UPDATE_APPLICATION_STATUS":
          this.syncApplicationStatusToCloud(payload.id, payload.status);
          break;
        case "ADD_INVOICE":
          this.syncInvoiceToCloud(payload);
          break;
        case "ADD_USER":
        case "UPDATE_USER":
          this.syncUserToCloud(payload);
          break;
        case "DELETE_USER":
          this.deleteCloudUser(payload.id);
          break;
        case "ADD_TASK":
          this.syncTaskToCloud(payload);
          break;
        case "UPDATE_TASK_STATUS":
          this.syncTaskStatusToCloud(payload.id, payload.status);
          break;
        case "DELETE_TASK":
          this.deleteCloudTask(payload.id);
          break;
        case "ADD_COURSE":
        case "UPDATE_COURSE":
          this.syncCourseToCloud(payload);
          break;
        case "DELETE_COURSE":
          this.deleteCloudCourse(payload.id);
          break;
        case "ADD_NOTICE":
        case "UPDATE_NOTICE":
          this.syncNoticeToCloud(payload);
          break;
        case "DELETE_NOTICE":
          this.deleteCloudNotice(payload.id);
          break;
        case "UPDATE_LANDING_SETTINGS":
          this.syncLandingSettings(payload);
          break;
        case "UPDATE_CRM_SETTINGS":
          this.syncCrmSettings(payload);
          break;
        case "ADD_WORK_LOG":
        case "UPDATE_WORK_LOG":
          this.syncWorkLogToCloud(payload);
          break;
        case "DELETE_WORK_LOG":
          this.deleteCloudWorkLog(payload.id);
          break;
        case "ADD_CERTIFICATE":
        case "UPDATE_CERTIFICATE":
          this.syncCertificateToCloud(payload);
          break;
        case "DELETE_CERTIFICATE":
          this.deleteCloudCertificate(payload.id);
          break;
        case "ADD_ATTENDANCE":
        case "UPDATE_ATTENDANCE":
          this.syncAttendanceToCloud(payload);
          break;
        case "ADD_LEAVE_REQUEST":
        case "UPDATE_LEAVE_STATUS":
          this.syncLeaveRequestToCloud(payload);
          break;
      }
    });

    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      try {
        this.broadcastChannel = new BroadcastChannel("bubt_tafe_realtime");
        this.broadcastChannel.onmessage = (event) => {
          if (event.data?.type === "LANDING_SETTINGS_UPDATED") {
            crmStore.setLandingSettingsFromSync(event.data.payload);
          } else if (event.data?.type === "CRM_SETTINGS_UPDATED") {
            crmStore.setCrmSystemSettingsFromSync(event.data.payload);
          } else if (event.data?.type === "NOTICES_UPDATED") {
            crmStore.setNoticesFromSync(event.data.payload);
          } else if (event.data?.type === "COURSES_UPDATED") {
            crmStore.setCoursesFromSync(event.data.payload);
          }
        };
      } catch (e) {
        console.warn("BroadcastChannel not supported", e);
      }
    }
  }

  private async postDbAction(action: string, payload: any) {
    if (typeof window === "undefined") return null;
    const promise = (async () => {
      try {
        const res = await fetch("/api/db", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Cache-Control": "no-cache" },
          cache: "no-store",
          body: JSON.stringify({ action, payload }),
        });
        return await res.json();
      } catch (e) {
        return null;
      }
    })();
    this.pendingMutations.add(promise);
    try {
      return await promise;
    } finally {
      this.pendingMutations.delete(promise);
    }
  }

  public initRealtimeListeners(): (() => void) | undefined {
    if (typeof window === "undefined") return undefined;
    this.subscriberCount += 1;

    if (!this.hasWindowListeners) {
      this.hasWindowListeners = true;
      window.addEventListener("focus", () => {
        if (Date.now() - this.lastFetchedAt > 5000) {
          void this.fetchAllCloudData();
        }
      });
    }

    if (Date.now() - this.lastFetchedAt > 1500) {
      void this.fetchAllCloudData();
    }

    return () => {
      this.subscriberCount = Math.max(0, this.subscriberCount - 1);
    };
  }

  // Hydrate entire CRM from PostgreSQL backend
  public async fetchAllCloudData(): Promise<void> {
    if (typeof window === "undefined") return;
    if (this.pendingMutations.size > 0) {
      await Promise.allSettled(Array.from(this.pendingMutations));
    }
    if (this.activeFetchPromise) {
      return this.activeFetchPromise;
    }

    this.activeFetchPromise = (async () => {
      try {
        const p = typeof window !== "undefined" ? window.location.pathname : "";
        const isAdminOrIntern = p.startsWith("/admin") || p.startsWith("/intern");
        const tableMode = isAdminOrIntern ? "all" : "public";
        const res = await fetch(`/api/db?table=${tableMode}&_t=${Date.now()}`, {
          cache: "no-store",
          headers: {
            "Cache-Control": "no-cache, no-store, must-revalidate",
            Pragma: "no-cache",
          },
        });
        if (!res.ok) {
          await this.fetchServerApiData();
          return;
        }
        const data = await res.json();
        if (!data.configured) {
          await this.fetchServerApiData();
          return;
        }

        this.lastFetchedAt = Date.now();

        if (data.landingSettings) {
          crmStore.setLandingSettingsFromSync(data.landingSettings);
        }
        if (data.crmSystemSettings) {
          crmStore.setCrmSystemSettingsFromSync(data.crmSystemSettings);
        }
        if (data.notices && data.notices.length > 0) {
          crmStore.setNoticesFromSync(data.notices);
        }
        if (data.users && data.users.length > 0) {
          const formattedUsers: User[] = data.users.map((d: any) => ({
            id: d.id,
            name: d.name,
            email: d.email,
            role: d.role,
            department: d.department,
            phone: d.phone,
            pin: d.pin !== null && d.pin !== undefined ? String(d.pin) : "",
            avatar: d.avatar || "/logo.png",
            joinedDate: d.joined_date,
            isActive: d.is_active !== false,
            position: d.position || undefined,
            internCertificateId: d.intern_certificate_id || undefined,
            contribution: d.contribution || undefined,
            startingDate: d.starting_date || undefined,
            endingDate: d.ending_date || undefined,
          }));
          crmStore.setUsersFromSync(formattedUsers);
        }
        if (Array.isArray(data.coursesCatalog) && data.coursesCatalog.length > 0) {
          crmStore.setCoursesFromSync(data.coursesCatalog);
        } else if (data.courses && data.courses.length > 0) {
          const formattedCourses: Course[] = data.courses.map((d: any) => ({
            id: d.id,
            code: d.code,
            title: d.title,
            category: d.category as any,
            description: d.description || "",
            duration: d.duration,
            totalHours: d.total_hours || d.totalHours || "",
            fees: Number(d.fees),
            discountFee: d.discount_fee !== undefined && d.discount_fee !== null ? Number(d.discount_fee) : Number(d.fees) * 0.9,
            schedule: d.schedule || "",
            seats: d.seats,
            enrolledCount: d.enrolled_count || 0,
            isActive: d.is_active !== false,
            trainerName: d.instructor || "",
            syllabus: Array.isArray(d.syllabus) ? d.syllabus : [],
          }));
          crmStore.setCoursesFromSync(formattedCourses);
        }
      if (data.applications && data.applications.length > 0) {
        const formattedApps: StudentApplication[] = data.applications.map((d: any) => ({
          id: d.id,
          applicationNo: d.application_no,
          fullName: d.full_name,
          email: d.email,
          phone: d.phone,
          altPhone: d.alt_phone,
          bubtStudentId: d.bubt_student_id,
          occupation: d.occupation || "Student",
          institute: d.institute || undefined,
          comment: d.comment || undefined,
          nidOrBirthCert: d.nid_or_birth_cert,
          gender: d.gender || "Male",
          address: d.address || "Mirpur, Dhaka",
          courseId: d.course_id,
          courseName: d.course_name,
          courseFee: Number(d.course_fee),
          preferredBatch: d.preferred_batch,
          status: d.status,
          appliedAt: d.applied_at,
          admittedAt: d.admitted_at,
          notes: d.notes,
        }));
        crmStore.setApplicationsFromSync(formattedApps);
      }
      if (data.invoices && data.invoices.length > 0) {
        const formattedInvoices: Invoice[] = data.invoices.map((d: any) => ({
          id: d.id,
          invoiceNumber: d.invoice_number,
          studentAppId: d.application_id,
          studentName: d.student_name,
          studentEmail: d.student_email,
          studentPhone: d.student_phone,
          bubtStudentId: d.bubt_student_id,
          courseId: "",
          courseName: d.course_name,
          courseCode: "",
          courseFee: Number(d.course_fee),
          discount: Number(d.discount),
          netPayable: Number(d.net_payable),
          paidAmount: Number(d.paid_amount),
          dueAmount: Number(d.due_amount),
          paymentMethod: d.payment_method,
          transactionId: d.transaction_id,
          status: d.status,
          issuedAt: d.issued_at,
          issuedBy: d.issued_by,
          receiptSentEmail: false,
        }));
        crmStore.setInvoicesFromSync(formattedInvoices);
      }
      if (data.tasks && data.tasks.length > 0) {
        const formattedTasks: InternTask[] = data.tasks.map((d: any) => {
          const matchedUser = crmStore.users.find((u) => u.id === d.assigned_to);
          const internName = d.assigned_user_name || (matchedUser ? matchedUser.name : (d.assigned_name || "Unassigned"));
          return {
            id: d.id,
            title: d.title,
            description: d.description || "",
            assignedTo: d.assigned_to,
            assignedName: internName,
            assignedToId: d.assigned_to || "",
            assignedToName: internName,
            category: d.category || "OPERATIONS",
            priority: d.priority,
            status: d.status,
            dueDate: d.due_date || "",
            createdAt: d.created_at,
          };
        });
        crmStore.setTasksFromSync(formattedTasks);
      }
      if (data.workLogs && data.workLogs.length > 0) {
        const formattedWorkLogs: WorkLog[] = data.workLogs.map((d: any) => {
          const matchedUser = crmStore.users.find(
            (u) => u.id === d.intern_id || ensureUUID(u.id) === d.intern_id
          );
          return {
            id: d.id,
            internId: d.intern_id,
            internName: matchedUser ? matchedUser.name : "Intern",
            date: d.date,
            tasksCompleted: d.tasks_completed,
            progressPercentage: Number(d.progress_percentage),
            blockers: d.blockers || undefined,
            timeSpentHours: Number(d.time_spent_hours),
            submittedAt: d.submitted_at,
            status: d.status || "PENDING_REVIEW",
            adminFeedback: d.admin_feedback || undefined,
            reviewedBy: d.reviewed_by || undefined,
            reviewedAt: d.reviewed_at || undefined,
          };
        });
        crmStore.setWorkLogsFromSync(formattedWorkLogs);
      }
      if (data.certificates && data.certificates.length > 0) {
        const formattedCerts: Certificate[] = data.certificates.map((d: any) => ({
          id: d.id,
          certificateId: d.certificate_id,
          studentName: d.student_name,
          studentEmail: d.student_email || undefined,
          studentPhone: d.student_phone || undefined,
          courseName: d.course_name,
          courseDuration: d.course_duration || "36 Hours",
          startingDate: d.starting_date || undefined,
          endingDate: d.ending_date || undefined,
          venue: d.venue || "BUBT Campus",
          issueDate: d.issue_date,
          status: d.status || "VERIFIED",
          position: d.position || undefined,
          contribution: d.contribution || undefined,
          isIntern: d.is_intern === true,
          department: d.department || undefined,
          studentAppId: d.student_app_id || undefined,
          issuedBy: d.issued_by || "BUBT TAFE Administration",
          remarks: d.remarks || undefined,
          createdAt: d.created_at,
        }));
        crmStore.setCertificatesFromSync(formattedCerts);
      }
      if (data.attendance && data.attendance.length > 0) {
        const formattedAttendance: AttendanceRecord[] = data.attendance.map((d: any) => {
          const matchedUser = crmStore.users.find(
            (u) => u.id === d.intern_id || ensureUUID(u.id) === d.intern_id
          );
          return {
            id: d.id,
            internId: d.intern_id,
            internName: matchedUser ? matchedUser.name : "Intern",
            date: d.date,
            checkInTime: d.check_in_time,
            checkOutTime: d.check_out_time || undefined,
            workingHours: Number(d.working_hours) || 0,
            status: d.status || "PRESENT",
            note: d.note || undefined,
          };
        });
        crmStore.setAttendanceFromSync(formattedAttendance);
      }
      if (data.leaves && data.leaves.length > 0) {
        const formattedLeaves: LeaveRequest[] = data.leaves.map((d: any) => {
          const matchedUser = crmStore.users.find(
            (u) => u.id === d.intern_id || ensureUUID(u.id) === d.intern_id
          );
          return {
            id: d.id,
            internId: d.intern_id,
            internName: matchedUser ? matchedUser.name : "Intern",
            leaveType: d.leave_type || "CASUAL",
            startDate: d.start_date,
            endDate: d.end_date,
            totalDays: Number(d.total_days) || 1,
            reason: d.reason,
            status: d.status || "PENDING",
            appliedDate: d.applied_date,
            adminRemark: d.admin_remark || undefined,
          };
        });
        crmStore.setLeavesFromSync(formattedLeaves);
      }
    } catch (e) {
      await this.fetchServerApiData();
    } finally {
      this.activeFetchPromise = null;
    }
    })();

    return this.activeFetchPromise;
  }

  public async fetchCloudApplications() {
    await this.fetchAllCloudData();
  }
  public async fetchCloudInvoices() {
    await this.fetchAllCloudData();
  }
  public async fetchCloudUsers() {
    await this.fetchAllCloudData();
  }
  public async fetchCloudTasks() {
    await this.fetchAllCloudData();
  }
  public async fetchCloudCourses() {
    await this.fetchAllCloudData();
  }
  public async fetchCloudWorkLogs() {
    await this.fetchAllCloudData();
  }
  public async fetchCloudCertificates() {
    await this.fetchAllCloudData();
  }
  public async fetchCloudAttendance() {
    await this.fetchAllCloudData();
  }
  public async fetchCloudLeaveRequests() {
    await this.fetchAllCloudData();
  }

  // --- SYNC ACTIONS TO POSTGRESQL ---

  public async syncApplicationToCloud(app: StudentApplication) {
    const payload: any = {
      application_no: app.applicationNo,
      full_name: app.fullName,
      email: app.email,
      phone: app.phone,
      alt_phone: app.altPhone || null,
      bubt_student_id: app.bubtStudentId || null,
      occupation: app.occupation || "Student",
      institute: app.institute || null,
      comment: app.comment || null,
      nid_or_birth_cert: app.nidOrBirthCert || null,
      gender: app.gender === "Female" ? "Female" : app.gender === "Other" ? "Other" : "Male",
      address: app.address || "Mirpur, Dhaka",
      course_id: app.courseId && UUID_REGEX.test(app.courseId) ? app.courseId : null,
      course_name: app.courseName,
      course_fee: Number(app.courseFee) || 0,
      preferred_batch: app.preferredBatch || null,
      status: ["PENDING", "REVIEWED", "ADMITTED", "REJECTED"].includes(app.status) ? app.status : "PENDING",
      notes: app.notes || null,
      applied_at: app.appliedAt || new Date().toISOString(),
    };
    if (app.id && UUID_REGEX.test(app.id)) {
      payload.id = app.id;
    }
    await this.postDbAction("UPSERT_APPLICATION", payload);
  }

  public async syncApplicationStatusToCloud(id: string, status: string) {
    await this.postDbAction("UPDATE_APPLICATION_STATUS", { id: ensureUUID(id), status });
  }

  public async syncInvoiceToCloud(invoice: Invoice) {
    const pMethod = ["BKASH", "NAGAD", "BANK", "CASH"].includes(invoice.paymentMethod?.toUpperCase())
      ? invoice.paymentMethod.toUpperCase()
      : "BKASH";
    const pStatus = ["PAID", "PARTIAL", "UNPAID"].includes(invoice.status?.toUpperCase())
      ? invoice.status.toUpperCase()
      : "UNPAID";

    const payload: any = {
      invoice_number: invoice.invoiceNumber,
      student_name: invoice.studentName,
      student_email: invoice.studentEmail || "student@bubt.edu.bd",
      student_phone: invoice.studentPhone || "+8801700000000",
      bubt_student_id: invoice.bubtStudentId || null,
      course_name: invoice.courseName,
      course_fee: Number(invoice.courseFee) || 0,
      discount: Number(invoice.discount) || 0,
      net_payable: Number(invoice.netPayable) || 0,
      paid_amount: Number(invoice.paidAmount) || 0,
      due_amount: Number(invoice.dueAmount) || 0,
      payment_method: pMethod,
      transaction_id: invoice.transactionId || null,
      status: pStatus,
      issued_by: invoice.issuedBy || "Admissions & Accounts",
      issued_at: invoice.issuedAt || new Date().toISOString(),
    };
    if (invoice.id && UUID_REGEX.test(invoice.id)) {
      payload.id = invoice.id;
    }
    if (invoice.studentAppId && UUID_REGEX.test(invoice.studentAppId)) {
      payload.application_id = invoice.studentAppId;
    }
    await this.postDbAction("UPSERT_INVOICE", payload);
  }

  public async syncUserToCloud(user: User) {
    const payload: any = {
      name: user.name,
      email: user.email.toLowerCase().trim(),
      role: ["ADMIN", "COUNSELOR", "INTERN"].includes(user.role) ? user.role : "INTERN",
      department: user.department || "Executive Management",
      phone: user.phone || null,
      pin: user.pin || "",
      avatar: user.avatar || "/logo.png",
      is_active: user.isActive !== false,
      joined_date: user.joinedDate || new Date().toISOString().split("T")[0],
      position: user.position || null,
      intern_certificate_id: user.internCertificateId || null,
      contribution: user.contribution || null,
      starting_date: user.startingDate || null,
      ending_date: user.endingDate || null,
    };
    if (user.id && UUID_REGEX.test(user.id)) {
      payload.id = user.id;
    }
    await this.postDbAction("UPSERT_USER", payload);
  }

  public async deleteCloudUser(userId: string) {
    await this.postDbAction("DELETE_USER", { id: ensureUUID(userId) });
  }

  public async syncTaskToCloud(task: InternTask) {
    let assignedId = task.assignedToId;
    if (!assignedId || !UUID_REGEX.test(assignedId)) {
      const internUser = crmStore.users.find(
        (u) => u.id === assignedId || u.name.toLowerCase() === (task.assignedToName || "").toLowerCase()
      ) || crmStore.users.find((u) => u.role === "INTERN");
      if (internUser && UUID_REGEX.test(internUser.id)) {
        assignedId = internUser.id;
      }
    }

    const payload: any = {
      id: ensureUUID(task.id),
      title: task.title,
      description: task.description || null,
      priority: ["LOW", "MEDIUM", "HIGH", "URGENT"].includes(task.priority) ? task.priority : "MEDIUM",
      status: ["TODO", "IN_PROGRESS", "IN_REVIEW", "COMPLETED"].includes(task.status) ? task.status : "TODO",
      due_date: task.dueDate ? task.dueDate.split("T")[0] : null,
      created_at: task.createdAt || new Date().toISOString(),
    };
    if (assignedId && UUID_REGEX.test(assignedId)) {
      payload.assigned_to = assignedId;
    }
    await this.postDbAction("UPSERT_TASK", payload);
  }

  public async syncTaskStatusToCloud(id: string, status: string) {
    await this.postDbAction("UPDATE_TASK_STATUS", { id: ensureUUID(id), status });
  }

  public async deleteCloudTask(taskId: string) {
    await this.postDbAction("DELETE_TASK", { id: ensureUUID(taskId) });
  }

  public async syncCourseToCloud(course: Course) {
    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage({
        type: "COURSES_UPDATED",
        payload: crmStore.courses,
      });
    }
    const payload: any = {
      code: course.code.trim().toUpperCase(),
      title: course.title,
      category: course.category || "Professional",
      duration: course.duration || "3 Months",
      fees: Number(course.fees) || 0,
      schedule: course.schedule || null,
      seats: Number(course.seats) || 25,
      enrolled_count: Number(course.enrolledCount) || 0,
      is_active: course.isActive !== false,
      instructor: course.trainerName || null,
      description: course.description || "",
      total_hours: course.totalHours || "",
      discount_fee: course.discountFee !== undefined ? Number(course.discountFee) : Number(course.fees) * 0.9,
      syllabus: course.syllabus || [],
      coursesCatalog: crmStore.courses,
    };
    if (course.id && UUID_REGEX.test(course.id)) {
      payload.id = course.id;
    }
    await this.postDbAction("UPSERT_COURSE", payload);
  }

  public async deleteCloudCourse(courseId: string) {
    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage({
        type: "COURSES_UPDATED",
        payload: crmStore.courses,
      });
    }
    await this.postDbAction("DELETE_COURSE", {
      id: ensureUUID(courseId),
      rawId: courseId,
      coursesCatalog: crmStore.courses,
    });
  }

  public async syncNoticeToCloud(notice: NoticeItem) {
    await this.postDbAction("UPSERT_NOTICE", {
      id: ensureUUID(notice.id),
      title: notice.title,
      description: notice.content,
      content: notice.content,
      category: ["ADMISSION", "EXAM", "GENERAL", "EVENT"].includes(notice.category) ? notice.category : "GENERAL",
      date: notice.date || new Date().toISOString().split("T")[0],
      is_active: notice.isActive !== false,
      is_pinned: notice.isPinned || false,
      link: notice.link || null,
    });
  }

  public async deleteCloudNotice(noticeId: string) {
    await this.postDbAction("DELETE_NOTICE", { id: ensureUUID(noticeId) });
  }

  public async syncWorkLogToCloud(log: WorkLog) {
    const payload: any = {
      id: ensureUUID(log.id),
      intern_id: ensureUUID(log.internId),
      date: log.date || new Date().toISOString().split("T")[0],
      tasks_completed: log.tasksCompleted,
      progress_percentage: Number(log.progressPercentage) || 0,
      blockers: log.blockers || null,
      time_spent_hours: Number(log.timeSpentHours) || 7.5,
      submitted_at: log.submittedAt || new Date().toISOString(),
      status: log.status || "PENDING_REVIEW",
      admin_feedback: log.adminFeedback || null,
      reviewed_by: log.reviewedBy || null,
      reviewed_at: log.reviewedAt || null,
    };
    await this.postDbAction("UPSERT_WORK_LOG", payload);
  }

  public async deleteCloudWorkLog(logId: string) {
    await this.postDbAction("DELETE_WORK_LOG", { id: ensureUUID(logId) });
  }

  public async syncCertificateToCloud(cert: Certificate) {
    const payload: any = {
      certificate_id: cert.certificateId,
      student_name: cert.studentName,
      student_email: cert.studentEmail || null,
      student_phone: cert.studentPhone || null,
      course_name: cert.courseName,
      course_duration: cert.courseDuration || "36 Hours",
      starting_date: cert.startingDate || null,
      ending_date: cert.endingDate || null,
      venue: cert.venue || "BUBT Campus",
      issue_date: cert.issueDate,
      status: ["VERIFIED", "COMPLETED", "REVOKED"].includes(cert.status) ? cert.status : "VERIFIED",
      position: cert.position || null,
      contribution: cert.contribution || null,
      is_intern: cert.isIntern === true,
      department: cert.department || null,
      issued_by: cert.issuedBy || "BUBT TAFE Administration",
      remarks: cert.remarks || null,
      created_at: cert.createdAt || new Date().toISOString(),
    };
    if (cert.id && UUID_REGEX.test(cert.id)) {
      payload.id = cert.id;
    }
    if (cert.studentAppId && UUID_REGEX.test(cert.studentAppId)) {
      payload.student_app_id = cert.studentAppId;
    }
    await this.postDbAction("UPSERT_CERTIFICATE", payload);
  }

  public async deleteCloudCertificate(id: string) {
    await this.postDbAction("DELETE_CERTIFICATE", { id });
  }

  public async syncAttendanceToCloud(record: AttendanceRecord) {
    let internUUID = ensureUUID(record.internId);
    const matched = crmStore.users.find(
      (u) =>
        u.id === record.internId ||
        ensureUUID(u.id) === record.internId ||
        u.name.toLowerCase() === record.internName?.toLowerCase()
    );
    if (matched) {
      internUUID = ensureUUID(matched.id);
    }
    const payload: any = {
      id: ensureUUID(record.id),
      intern_id: internUUID,
      date: record.date || new Date().toISOString().split("T")[0],
      check_in_time: record.checkInTime || "09:00 AM",
      check_out_time: record.checkOutTime || null,
      working_hours: Number(record.workingHours) || 0,
      status: ["PRESENT", "LATE", "ABSENT", "HALF_DAY"].includes(record.status)
        ? record.status
        : "PRESENT",
      note: record.note || null,
    };
    await this.postDbAction("UPSERT_ATTENDANCE", payload);
  }

  public async syncLeaveRequestToCloud(req: LeaveRequest) {
    let internUUID = ensureUUID(req.internId);
    const matched = crmStore.users.find(
      (u) =>
        u.id === req.internId ||
        ensureUUID(u.id) === req.internId ||
        u.name.toLowerCase() === req.internName?.toLowerCase()
    );
    if (matched) {
      internUUID = ensureUUID(matched.id);
    }
    const payload: any = {
      id: ensureUUID(req.id),
      intern_id: internUUID,
      leave_type: ["SICK", "CASUAL", "ACADEMIC"].includes(req.leaveType)
        ? req.leaveType
        : "CASUAL",
      start_date: req.startDate || new Date().toISOString().split("T")[0],
      end_date: req.endDate || new Date().toISOString().split("T")[0],
      total_days: Number(req.totalDays) || 1,
      reason: req.reason || "General leave request",
      status: ["PENDING", "APPROVED", "REJECTED"].includes(req.status)
        ? req.status
        : "PENDING",
      admin_remark: req.adminRemark || null,
      applied_date: req.appliedDate || new Date().toISOString(),
    };
    await this.postDbAction("UPSERT_LEAVE_REQUEST", payload);
  }

  public async pushAllLocalDataToCloud() {
    try {
      const checkRes = await fetch("/api/db");
      const checkJson = await checkRes.json();
      if (!checkJson.configured) {
        return { success: false, message: "PostgreSQL DATABASE_URL is not configured in .env.local" };
      }

      const courses = crmStore.courses;
      const applications = crmStore.applications;
      const invoices = crmStore.invoices;
      const users = crmStore.users;
      const tasks = crmStore.tasks;
      const notices = crmStore.notices;
      const landingSettings = crmStore.landingSettings;
      const workLogs = crmStore.workLogs;
      const certificates = crmStore.certificates;
      const attendance = crmStore.attendance;
      const leaves = crmStore.leaves;

      await this.syncLandingSettings(landingSettings);
      await this.syncNotices(notices);

      for (const u of users) await this.syncUserToCloud(u);
      for (const course of courses) await this.syncCourseToCloud(course);
      for (const app of applications) await this.syncApplicationToCloud(app);
      for (const inv of invoices) await this.syncInvoiceToCloud(inv);
      for (const t of tasks) await this.syncTaskToCloud(t);
      for (const wl of workLogs) await this.syncWorkLogToCloud(wl);
      for (const cert of certificates) await this.syncCertificateToCloud(cert);
      for (const att of attendance) await this.syncAttendanceToCloud(att);
      for (const leave of leaves) await this.syncLeaveRequestToCloud(leave);

      return {
        success: true,
        count:
          applications.length +
          invoices.length +
          courses.length +
          notices.length +
          tasks.length +
          users.length +
          workLogs.length +
          certificates.length +
          attendance.length +
          leaves.length,
      };
    } catch (e: any) {
      console.error("Error pushing local data to PostgreSQL:", e);
      return { success: false, message: e.message };
    }
  }

  public async logChatMessageToCloud(
    sessionType: "COUNSELOR" | "ANALYST",
    sender: "USER" | "AI",
    messageText: string,
    language: string = "EN",
    visitorInfo?: { name?: string; phone?: string; email?: string }
  ) {
    try {
      const sessionId = this.activeSessions[sessionType];
      const res = await this.postDbAction("LOG_CHAT", {
        sessionId,
        sessionType,
        sender,
        messageText,
        language,
        visitorInfo,
      });
      if (res?.sessionId) {
        this.activeSessions[sessionType] = res.sessionId;
      }
    } catch (e) {
      // ignore
    }
  }

  private async fetchServerApiData() {
    try {
      const res = await fetch(`/api/cms?_t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json.landingSettings) {
          crmStore.setLandingSettingsFromSync(json.landingSettings);
        }
        if (Array.isArray(json.coursesCatalog) && json.coursesCatalog.length > 0) {
          crmStore.setCoursesFromSync(json.coursesCatalog);
        }
        if (json.notices && json.notices.length > 0) {
          crmStore.setNoticesFromSync(json.notices);
        }
      }
    } catch {}
  }

  public async syncLandingSettings(settings: LandingPageSettings) {
    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage({
        type: "LANDING_SETTINGS_UPDATED",
        payload: settings,
      });
    }
    await this.postDbAction("UPSERT_LANDING_SETTINGS", { data: settings });
  }

  public async syncCrmSettings(settings: CRMSystemSettings) {
    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage({
        type: "CRM_SETTINGS_UPDATED",
        payload: settings,
      });
    }
    await this.postDbAction("UPSERT_CRM_SETTINGS", { data: settings });
  }

  public async syncNotices(notices: NoticeItem[]) {
    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage({
        type: "NOTICES_UPDATED",
        payload: notices,
      });
    }
    for (const notice of notices) {
      await this.syncNoticeToCloud(notice);
    }
  }
}

export const syncService = new GlobalSyncService();
