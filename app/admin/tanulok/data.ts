import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { addLesson, emptyProgress, type LessonSummary, type StudentOverview } from "./metrics";

const PAGE_SIZE = 500;
const ID_BATCH = 100;
type Client = ReturnType<typeof createAdminClient>;
type Contract = {
  id: string;
  contract_number: string;
  student_name: string;
  course_category: string;
  status: "active" | "cancelled";
};
type Profile = {
  user_id: string;
  display_name: string;
  student_category: string | null;
  student_contract_id: string | null;
  is_active: boolean;
  premium_active: boolean;
  is_test_account: boolean;
  booking_plan: "standard" | "intensive";
};
type Instructor = { user_id: string; display_name: string; is_active: boolean };
type Assignment = { student_user_id: string; instructor_user_id: string };
type SummaryRow = LessonSummary & { student_user_id: string; id: string };
export type LessonDetail = LessonSummary & {
  id: string;
  instructor_user_id: string;
  ended_at: string;
  duration_seconds: number;
  instructor_notes: string;
  homework: string;
  is_simulated: boolean;
};
type QueryResult<T> = { data: T[] | null; error: { message: string } | null };
async function pages<T>(getPage: (offset: number, end: number) => PromiseLike<QueryResult<T>>): Promise<T[]> {
  const rows: T[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const { data, error } = await getPage(offset, offset + PAGE_SIZE - 1);
    if (error || !data) throw new Error("Az adminisztrátori adatok nem tölthetők be.");
    rows.push(...data);
    if (data.length < PAGE_SIZE) return rows;
  }
}
async function batches<T>(ids: string[], getBatch: (batch: string[]) => Promise<T[]>): Promise<T[]> {
  const result: T[] = [];
  for (let start = 0; start < ids.length; start += ID_BATCH) {
    result.push(...await getBatch(ids.slice(start, start + ID_BATCH)));
  }
  return result;
}
const CONTRACT_FIELDS = "id,contract_number,student_name,course_category,status";
const PROFILE_FIELDS = "user_id,display_name,student_category,student_contract_id,is_active,premium_active,is_test_account,booking_plan";
const SUMMARY_FIELDS = "id,student_user_id,lesson_type,lesson_hours,start_odometer,end_odometer,started_at";
const DETAIL_FIELDS = "id,instructor_user_id,lesson_type,lesson_hours,start_odometer,end_odometer,started_at,ended_at,duration_seconds,instructor_notes,homework,is_simulated";

async function instructors(client: Client) {
  return pages<Instructor>((from, to) => client.from("mobile_profiles").select("user_id,display_name,is_active")
    .eq("role", "instructor").order("user_id").range(from, to));
}
async function assigned(client: Client, studentIds: string[]) {
  return batches<Assignment>(studentIds, (ids) =>
    pages<Assignment>((from, to) => client.from("mobile_instructor_students").select("student_user_id,instructor_user_id")
      .in("student_user_id", ids).order("student_user_id").order("instructor_user_id").range(from, to)));
}
async function summaries(client: Client, studentIds: string[]) {
  return batches<SummaryRow>(studentIds, (ids) =>
    pages<SummaryRow>((from, to) => client.from("driving_lessons").select(SUMMARY_FIELDS)
      .in("student_user_id", ids).eq("is_simulated", false).order("id").range(from, to)));
}
function studentOverview(contract: Contract | null, profile: Profile | null, assignmentRows: Assignment[], instructorMap: Map<string, Instructor>): StudentOverview {
  const instructorIds = profile ? [...new Set(assignmentRows.filter((item) => item.student_user_id === profile.user_id).map((item) => item.instructor_user_id))] : [];
  return {
    key: contract?.id ?? profile!.user_id,
    name: contract?.student_name ?? profile!.display_name,
    contractNumber: contract?.contract_number ?? null,
    contractStatus: contract?.status ?? "test",
    category: contract?.course_category ?? profile?.student_category ?? null,
    profileId: profile?.user_id ?? null,
    isActive: profile?.is_active ?? false,
    premiumActive: profile?.premium_active ?? false,
    isTest: profile?.is_test_account ?? false,
    plan: profile?.booking_plan ?? null,
    instructorNames: instructorIds.map((id) => {
      const instructor = instructorMap.get(id);
      return instructor ? instructor.display_name + (instructor.is_active ? "" : " (inaktív)") : "Ismeretlen oktató";
    }),
    instructorIds,
    progress: emptyProgress(),
  };
}

export async function getStudentOverview(client: Client, includeTest: boolean) {
  const [contracts, profiles, instructorRows] = await Promise.all([
    pages<Contract>((from, to) => client.from("training_contracts").select(CONTRACT_FIELDS).order("id").range(from, to)),
    pages<Profile>((from, to) => {
      let query = client.from("mobile_profiles").select(PROFILE_FIELDS).eq("role", "student");
      if (!includeTest) query = query.eq("is_test_account", false);
      return query.order("user_id").range(from, to);
    }),
    instructors(client),
  ]);
  const contractsById = new Map(contracts.map((contract) => [contract.id, contract]));
  const validProfiles = profiles.filter((profile) => profile.is_test_account ? includeTest : profile.student_contract_id !== null && contractsById.has(profile.student_contract_id));
  const profileByContract = new Map(validProfiles.filter((profile) => profile.student_contract_id).map((profile) => [profile.student_contract_id!, profile]));
  const instructorMap = new Map(instructorRows.map((instructor) => [instructor.user_id, instructor]));
  const profileIds = validProfiles.map((profile) => profile.user_id);
  const [assignments, lessons] = await Promise.all([assigned(client, profileIds), summaries(client, profileIds)]);
  const students = contracts.map((contract) => studentOverview(contract, profileByContract.get(contract.id) ?? null, assignments, instructorMap));
  if (includeTest) {
    students.push(...validProfiles.filter((profile) => profile.is_test_account).map((profile) => studentOverview(null, profile, assignments, instructorMap)));
  }
  const studentByProfile = new Map(students.filter((student) => student.profileId).map((student) => [student.profileId!, student]));
  for (const lesson of lessons) {
    const student = studentByProfile.get(lesson.student_user_id);
    if (student) addLesson(student.progress, lesson);
  }
  students.sort((a,b) => a.name.localeCompare(b.name, "hu-HU"));
  return { students, instructors: instructorRows.map((row) => ({ id: row.user_id, name: row.display_name + (row.is_active ? "" : " (inaktív)") })).sort((a,b) => a.name.localeCompare(b.name, "hu-HU")) };
}

export async function getStudentDetail(client: Client, key: string, test: boolean, requestedPage: number) {
  let contract: Contract | null = null;
  let profile: Profile | null = null;
  if (test) {
    const result = await client.from("mobile_profiles").select(PROFILE_FIELDS).eq("user_id", key).eq("role", "student").eq("is_test_account", true).maybeSingle();
    if (result.error) throw new Error("A tanulói adatok nem tölthetők be.");
    profile = result.data as Profile | null;
    if (!profile) return null;
  } else {
    const result = await client.from("training_contracts").select(CONTRACT_FIELDS).eq("id", key).maybeSingle();
    if (result.error) throw new Error("A képzési szerződés nem tölthető be.");
    contract = result.data as Contract | null;
    if (!contract) return null;
    const profileResult = await client.from("mobile_profiles").select(PROFILE_FIELDS).eq("role", "student").eq("student_contract_id", key).eq("is_test_account", false).maybeSingle();
    if (profileResult.error) throw new Error("A tanulói fiók nem tölthető be.");
    profile = profileResult.data as Profile | null;
  }
  const [instructorRows, assignments, summaryRows] = await Promise.all([
    instructors(client),
    assigned(client, profile ? [profile.user_id] : []),
    summaries(client, profile ? [profile.user_id] : []),
  ]);
  const instructorMap = new Map(instructorRows.map((instructor) => [instructor.user_id, instructor]));
  const student = studentOverview(contract, profile, assignments, instructorMap);
  for (const row of summaryRows) addLesson(student.progress, row);
  const perPage = 20;
  let lessons: LessonDetail[] = [];
  let total = 0;
  let page = 1;
  if (profile) {
    const { count, error } = await client.from("driving_lessons").select("id", { count: "exact", head: true }).eq("student_user_id", profile.user_id);
    if (error || count === null) throw new Error("A vezetési karton nem tölthető be.");
    total = count;
    page = Math.max(1, Math.min(requestedPage, Math.max(1, Math.ceil(total / perPage))));
    const result = await client.from("driving_lessons").select(DETAIL_FIELDS).eq("student_user_id", profile.user_id)
      .order("started_at", { ascending: false }).order("id").range((page - 1) * perPage, page * perPage - 1);
    if (result.error || !result.data) throw new Error("A vezetési karton nem tölthető be.");
    lessons = result.data as LessonDetail[];
  }
  return { student, lessons, total, page, perPage, instructorNames: new Map(instructorRows.map((row) => [row.user_id, row.display_name])) };
}
