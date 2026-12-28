export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  Time: { input: unknown; output: unknown; }
};

/** Aktivitäts-Kennzahlen aus dem Audit-Log (bezogen auf das aktive Semester). */
export type ActivitySummary = {
  __typename?: 'ActivitySummary';
  /** Anzahl unterschiedlicher handelnder Nutzer in den letzten 7 Tagen. */
  distinctUsers7d: Scalars['Int']['output'];
  /** Anzahl fehlgeschlagener Operationen in den letzten 7 Tagen. */
  errors7d: Scalars['Int']['output'];
  /** Anzahl mutierender Operationen der letzten 7 Tage. */
  last7d: Scalars['Int']['output'];
  /** Anzahl mutierender Operationen der letzten 24 Stunden. */
  last24h: Scalars['Int']['output'];
  /** Die häufigsten Operationen der letzten 7 Tage (absteigend), gekappt. */
  topOperations: Array<OperationCount>;
};

export type AdditionalExam = {
  __typename?: 'AdditionalExam';
  ancode: Scalars['Int']['output'];
  /** date in dd.mm.yyyy. */
  date: Scalars['String']['output'];
  rooms: Array<AdditionalExamRoom>;
  /** time in HH:MM. */
  time: Scalars['String']['output'];
};

export type AdditionalExamInput = {
  ancode: Scalars['Int']['input'];
  date: Scalars['String']['input'];
  rooms: Array<AdditionalExamRoomInput>;
  time: Scalars['String']['input'];
};

export type AdditionalExamRoom = {
  __typename?: 'AdditionalExamRoom';
  duration: Scalars['Int']['output'];
  invigilatorID: Scalars['Int']['output'];
  isHandicap: Scalars['Boolean']['output'];
  isReserve: Scalars['Boolean']['output'];
  roomName: Scalars['String']['output'];
  studentCount: Scalars['Int']['output'];
};

export type AdditionalExamRoomInput = {
  duration: Scalars['Int']['input'];
  invigilatorID: Scalars['Int']['input'];
  isHandicap: Scalars['Boolean']['input'];
  isReserve: Scalars['Boolean']['input'];
  roomName: Scalars['String']['input'];
  studentCount: Scalars['Int']['input'];
};

/** Plattform-Überblick für Admins. */
export type AdminOverview = {
  __typename?: 'AdminOverview';
  /** Das aktuell aktive Semester, z. B. "2026-SS". */
  activeSemester: Scalars['String']['output'];
  /** Aktivitäts-Kennzahlen aus dem Audit-Log des aktiven Semesters (24h/7d/Fehler/aktive Nutzer + Top-Operationen). */
  activity: ActivitySummary;
  /** Backup-Fälligkeit des aktiven Semesters (Änderungen seit dem letzten Dump). */
  backup: BackupStatus;
  /** Zeitpunkt, zu dem diese Übersicht erhoben wurde. */
  generatedAt: Scalars['Time']['output'];
  /** Laufzeit-Status: ob gerade geschrieben werden darf und ob das Semester schreibgeschützt ist. */
  live: LiveStatus;
  /** Die jüngsten Audit-Einträge (neueste zuerst) des aktiven Semesters. */
  recentActivity: Array<MutationLogEntry>;
  /** Die jüngsten fehlgeschlagenen Operationen (neueste zuerst) des aktiven Semesters. */
  recentErrors: Array<MutationLogEntry>;
  /** Die jüngsten externen Transfers (ZPA/Anny) des aktiven Semesters. */
  recentSyncs: Array<SyncLogEntry>;
  /** Anzahl der Nutzer je Rolle. */
  roleCounts: RoleCounts;
  /** Zustand des Auto-Syncs und des Admin-Digests. */
  scheduler: SchedulerStatus;
  /** Alle bekannten Semester mit Read-only-/Schema-Stand. */
  semesters: Array<Semester>;
  /** Build-Version und verbundene Datenbank des laufenden Servers. */
  server: ServerInfo;
  /** Die Zugriffsliste (alle bekannten Login-Identitäten). */
  users: Array<User>;
};

export type AnCode = {
  __typename?: 'AnCode';
  zpaAncode: Scalars['Int']['output'];
};

/**
 * Ancodes bundles an exam's internal (ZPA) ancode with its external Primuss identities.
 * Internal use → zpaAncode; external communication (Primuss/MUC.DAI) → primussAncodes.
 * For FK07 exams they are normally equal; for MUC.DAI/external exams they differ.
 */
export type Ancodes = {
  __typename?: 'Ancodes';
  primussAncodes: Array<ZpaPrimussAncodes>;
  zpaAncode: Scalars['Int']['output'];
};

export type AnnyBooking = {
  __typename?: 'AnnyBooking';
  blockerEndDate: Scalars['Time']['output'];
  blockerStartDate: Scalars['Time']['output'];
  bookingGroupIdentifier?: Maybe<Scalars['String']['output']>;
  canEdit: Scalars['Boolean']['output'];
  cancelableUntil?: Maybe<Scalars['Time']['output']>;
  canceledAt?: Maybe<Scalars['Time']['output']>;
  chargedDuration: Scalars['Int']['output'];
  createdAt: Scalars['Time']['output'];
  description: Scalars['String']['output'];
  endDate: Scalars['Time']['output'];
  hasCustomDescription: Scalars['Boolean']['output'];
  isBlocker: Scalars['Boolean']['output'];
  isEditable: Scalars['Boolean']['output'];
  manuallyCreated: Scalars['Boolean']['output'];
  /** true when the booking's personalization name is one of ours (annyConfig.personalizationNames). */
  mine: Scalars['Boolean']['output'];
  note: Scalars['String']['output'];
  number: Scalars['String']['output'];
  personalizationName: Scalars['String']['output'];
  room?: Maybe<Scalars['String']['output']>;
  self: Scalars['String']['output'];
  startDate: Scalars['Time']['output'];
  status: Scalars['String']['output'];
  updatedAt: Scalars['Time']['output'];
};

export type AnnyConfig = {
  __typename?: 'AnnyConfig';
  /** names whose bookings are flagged as ours (mine=true). */
  personalizationNames: Array<Scalars['String']['output']>;
};

export type ArgFilterInput = {
  key: Scalars['String']['input'];
  value: Scalars['String']['input'];
};

export type AssembledExam = {
  __typename?: 'AssembledExam';
  ancode: Scalars['Int']['output'];
  /** internal/external ancode identity of the exam (zpaAncode + program-scoped primussAncodes) */
  ancodes: Ancodes;
  conflicts: Array<ZpaConflict>;
  constraints?: Maybe<Constraints>;
  /**
   * Students listed in more than one Sammelliste for this exam. They stay only in
   * the list of the program they are enrolled in (or the first one) and are taken
   * out of the others. Null for exams assembled before this was introduced.
   */
  duplicateRegs?: Maybe<Array<DuplicateStudentReg>>;
  mainExamer: Teacher;
  maxDuration: Scalars['Int']['output'];
  ntas: Array<Nta>;
  primussExams: Array<EnhancedPrimussExam>;
  studentRegsCount: Scalars['Int']['output'];
  zpaExam: ZpaExam;
};

export type AssembledExamsChange = {
  __typename?: 'AssembledExamsChange';
  ancode: Scalars['Int']['output'];
  /** human-readable change descriptions, e.g. 'Anmeldungen 42 → 43'. */
  details: Array<Scalars['String']['output']>;
  /** added | removed | changed */
  kind: Scalars['String']['output'];
  module: Scalars['String']['output'];
};

export type AssembledExamsState = {
  __typename?: 'AssembledExamsState';
  /** when they were last marked stale or (re)generated. */
  changedAt?: Maybe<Scalars['Time']['output']>;
  /** true when the assembled exams are stale relative to their inputs. */
  dirty: Scalars['Boolean']['output'];
  /** the operation that last marked them stale (mutation/subscription name). */
  reason?: Maybe<Scalars['String']['output']>;
};

export type BackupStatus = {
  __typename?: 'BackupStatus';
  /** True when there were mutations after the last dump (or a dump was never taken). */
  hasUnsavedChanges: Scalars['Boolean']['output'];
  /** Timestamp of the most recent change (mutation log); null if nothing changed yet. */
  lastChangeAt?: Maybe<Scalars['Time']['output']>;
  /** When the last full semester ZIP dump was downloaded; null if never. */
  lastDumpAt?: Maybe<Scalars['Time']['output']>;
};

/** BalanceReport: are all invigilators within ±tolerance of their target minutes. */
export type BalanceReport = {
  __typename?: 'BalanceReport';
  invigilators: Scalars['Int']['output'];
  maxOver: Scalars['Int']['output'];
  maxUnder: Scalars['Int']['output'];
  over: Scalars['Int']['output'];
  satisfied: Scalars['Boolean']['output'];
  toleranceMin: Scalars['Int']['output'];
  under: Scalars['Int']['output'];
  withinTolerance: Scalars['Int']['output'];
};

/** A room blocked at one exam time (not usable for planning there). */
export type BlockedRoom = {
  __typename?: 'BlockedRoom';
  reason?: Maybe<Scalars['String']['output']>;
  room: Scalars['String']['output'];
  /** Absolute start time of the blocked slot. */
  starttime?: Maybe<Scalars['Time']['output']>;
};

export type BuildingLoad = {
  __typename?: 'BuildingLoad';
  /**
   * seats of the ordinary rooms allowed in the slot outside the T-building: no
   * lab, SEB, EXaHM or NTA room. Only these can take an exam without special room
   * needs; requested rooms count only when requested for this slot.
   */
  rbauPlainSeats: Scalars['Int']['output'];
  /**
   * students of our own exams without special room needs (no lab, EXaHM or SEB)
   * that sit in ordinary R-building rooms; NTAs in a room of their own are not counted.
   */
  rbauPlainStudents: Scalars['Int']['output'];
  /**
   * seats of all rooms allowed in the slot that are not booked via Anny (incl. NTA
   * rooms, labs and requested rooms) — an upper bound.
   */
  rbauSeats: Scalars['Int']['output'];
  /** students of our own exams (not online) that sit in the R-building. */
  rbauStudents: Scalars['Int']['output'];
  source: BuildingLoadSource;
  starttime: Scalars['Time']['output'];
  /** usable seats of the T-building rooms we booked for the slot (after the reserve tbauReductionPercent); 0 = nothing booked. */
  tbauSeats: Scalars['Int']['output'];
  /** physical seats of the booked T-building rooms. */
  tbauSeatsPhysical: Scalars['Int']['output'];
  /** students of our own exams that sit in the T-building. */
  tbauStudents: Scalars['Int']['output'];
};

/**
 * How the students of a slot were split between the buildings: ROOMS = from the room plan,
 * PREPLAN = from pre-planned rooms (e.g. the EXaHM/SEB phase proposal), INFERRED = estimated
 * (EXaHM/SEB exams in the T-building when it is booked, everything else in the R-building).
 * A slot gets the least certain source of any of its exams.
 */
export enum BuildingLoadSource {
  Inferred = 'INFERRED',
  Preplan = 'PREPLAN',
  Rooms = 'ROOMS'
}

export type Conflict = {
  __typename?: 'Conflict';
  ancode: Scalars['Int']['output'];
  numberOfStuds: Scalars['Int']['output'];
};

/**
 * ConflictDecision is an explicit per-student override of the automatic handling:
 * ACCEPT drops that student's proximity penalty; VETO forces it to count at full weight
 * (overriding an automatic repeat down-weighting).
 */
export enum ConflictDecision {
  Accept = 'ACCEPT',
  Veto = 'VETO'
}

export type ConflictPerProgram = {
  __typename?: 'ConflictPerProgram';
  conflicts: Array<Conflict>;
  program: Scalars['String']['output'];
};

export type ConflictStudent = {
  __typename?: 'ConflictStudent';
  /** effective: penalty dropped for this student (explicit ACCEPT, or autoAccepted and not vetoed). */
  accepted: Scalars['Boolean']['output'];
  /**
   * true if this is (heuristically) a repeat for this student (repeater exam or
   * the student's semester is above the exam's) — auto down-weighted and accepted by default.
   */
  autoAccepted: Scalars['Boolean']['output'];
  /** explicit decision for this student, if any (overrides the automatic handling). */
  decision?: Maybe<ConflictDecision>;
  /** the student's cohort/group, e.g. "IF4B". */
  group: Scalars['String']['output'];
  mtknr: Scalars['String']['output'];
  name: Scalars['String']['output'];
  /** the student's study program, e.g. "IF". */
  program: Scalars['String']['output'];
};

export type Conflicts = {
  __typename?: 'Conflicts';
  ancode: Scalars['Int']['output'];
  conflicts: Array<Conflict>;
  mainExamer: Scalars['String']['output'];
  module: Scalars['String']['output'];
};

export type ConflictsPerProgramAncode = {
  __typename?: 'ConflictsPerProgramAncode';
  ancode: Scalars['Int']['output'];
  conflicts?: Maybe<Conflicts>;
  program: Scalars['String']['output'];
};

export type ConnectedExam = {
  __typename?: 'ConnectedExam';
  /**
   * Programs whose Primuss mapping was added by hand (addPrimussAncode) and can be
   * removed with removePrimussAncode. All other mappings come from ZPA; they cannot be
   * removed, only overridden per program by adding another one or switched off with
   * disconnectPrimussAncode.
   */
  addedPrograms: Array<Scalars['String']['output']>;
  /**
   * Programs whose mapping was switched off by hand (disconnectPrimussAncode); they
   * are not in primussExams. removePrimussAncode restores the ZPA mapping.
   */
  disconnectedPrograms: Array<Scalars['String']['output']>;
  /**
   * Only for a generated exam of a joint program that no longer belongs to a row of
   * the joint import (orphaned): the import rows it can be given back with
   * adoptJointExam, the most likely ones (same module) first. null otherwise.
   */
  jointOrphanCandidates?: Maybe<Array<JointExam>>;
  otherPrimussExams: Array<PrimussExam>;
  primussExams: Array<PrimussExam>;
  /** Findings from connecting ZPA and Primuss data, graded by level. */
  warnings: Array<ConnectedExamWarning>;
  zpaExam: ZpaExam;
};

/** A finding from connecting a ZPA exam to its Primuss registrations. */
export type ConnectedExamWarning = {
  __typename?: 'ConnectedExamWarning';
  /** The Primuss ancode this finding refers to, if any. */
  ancode?: Maybe<Scalars['Int']['output']>;
  /** The examer of the referenced Primuss exam, if known. */
  examer?: Maybe<Scalars['String']['output']>;
  /** info | warning | error */
  level: Scalars['String']['output'];
  message: Scalars['String']['output'];
  /** The module/exam name of the referenced Primuss exam, if known. */
  module?: Maybe<Scalars['String']['output']>;
  /** The Primuss program this finding refers to (for an add/fix/remove action), if any. */
  program?: Maybe<Scalars['String']['output']>;
};

export type ConstraintCost = {
  __typename?: 'ConstraintCost';
  cost: Scalars['Float']['output'];
  name: Scalars['String']['output'];
  /** German label of the rule, for display (name is the stable key). */
  title?: Maybe<Scalars['String']['output']>;
};

export type Constraints = {
  __typename?: 'Constraints';
  ancode: Scalars['Int']['output'];
  /** do not upload this exam to the ZPA when publishing the plan. */
  doNotPublish: Scalars['Boolean']['output'];
  excludeDays?: Maybe<Array<Scalars['Time']['output']>>;
  fixedDay?: Maybe<Scalars['Time']['output']>;
  fixedTime?: Maybe<Scalars['Time']['output']>;
  /**
   * Plan this exam at any time although students of a joint study program (e.g. MUC.DAI)
   * are registered: the schedule generator does not restrict it to that program's reserved
   * times. The students' conflicts with their other exams still count.
   */
  ignoreJointSlots: Scalars['Boolean']['output'];
  /**
   * fixed exam location/campus, e.g. "Campus Pasing"; empty = default campus
   * (Lothstraße). Used for a minimum travel gap between exams at different campuses.
   */
  location?: Maybe<Scalars['String']['output']>;
  notPlannedByMe: Scalars['Boolean']['output'];
  /** the faculty that plans this exam when notPlannedByMe (e.g. "FK10" for Pasing ZPA exams). */
  notPlannedByMeInFK?: Maybe<Scalars['String']['output']>;
  online: Scalars['Boolean']['output'];
  /** plan this exam even though it has no registrations (the schedule generator skips such exams otherwise). */
  planWithoutRegs: Scalars['Boolean']['output'];
  possibleDays?: Maybe<Array<Scalars['Time']['output']>>;
  /**
   * Teacher ids of the people who have to invigilate this exam, each in a room of their own
   * (any of the exam's rooms). The schedule generator avoids times at which they cannot, the
   * invigilation generator assigns them. Belongs to the exam, so it survives a change of its
   * time or rooms, unlike a pre-planned invigilation.
   */
  requiredInvigilators?: Maybe<Array<Scalars['Int']['output']>>;
  roomConstraints?: Maybe<RoomConstraints>;
  sameSlot?: Maybe<Array<Scalars['Int']['output']>>;
  /**
   * Ancode of the exam this exam follows: it is never scheduled by itself, its time and its
   * rooms (without students) are copied from that exam. For a second ZPA exam that has no
   * registrations and is written together with another one.
   */
  sameTimeAndRoomAs?: Maybe<Scalars['Int']['output']>;
};

export type ConstraintsInput = {
  additionalSeats?: InputMaybe<Scalars['Int']['input']>;
  allowedRooms?: InputMaybe<Array<Scalars['String']['input']>>;
  comments?: InputMaybe<Scalars['String']['input']>;
  doNotPublish?: InputMaybe<Scalars['Boolean']['input']>;
  exahm?: InputMaybe<Scalars['Boolean']['input']>;
  excludeDays?: InputMaybe<Array<Scalars['Time']['input']>>;
  fixedDay?: InputMaybe<Scalars['Time']['input']>;
  fixedTime?: InputMaybe<Scalars['Time']['input']>;
  /** do not restrict this exam to the reserved times of joint study programs. */
  ignoreJointSlots?: InputMaybe<Scalars['Boolean']['input']>;
  kdpJiraURL?: InputMaybe<Scalars['String']['input']>;
  lab?: InputMaybe<Scalars['Boolean']['input']>;
  location?: InputMaybe<Scalars['String']['input']>;
  maxStudents?: InputMaybe<Scalars['Int']['input']>;
  notPlannedByMe?: InputMaybe<Scalars['Boolean']['input']>;
  /** the faculty that plans this exam when notPlannedByMe (e.g. "FK10"). */
  notPlannedByMeInFK?: InputMaybe<Scalars['String']['input']>;
  online?: InputMaybe<Scalars['Boolean']['input']>;
  placesWithSocket?: InputMaybe<Scalars['Boolean']['input']>;
  /** plan this exam even though it has no registrations. */
  planWithoutRegs?: InputMaybe<Scalars['Boolean']['input']>;
  possibleDays?: InputMaybe<Array<Scalars['Time']['input']>>;
  /** Trailing time (Nachlauf) in minutes after the exam; total that replaces the default 15. */
  postExamMinutes?: InputMaybe<Scalars['Int']['input']>;
  /** Lead time (Vorlauf) in minutes before the exam; total that replaces the default 15. */
  preExamMinutes?: InputMaybe<Scalars['Int']['input']>;
  /** teacher ids of the people who have to invigilate this exam (any of its rooms). */
  requiredInvigilators?: InputMaybe<Array<Scalars['Int']['input']>>;
  sameSlot?: InputMaybe<Array<Scalars['Int']['input']>>;
  /** ancode of the exam whose time and rooms this exam takes over. */
  sameTimeAndRoomAs?: InputMaybe<Scalars['Int']['input']>;
  seb?: InputMaybe<Scalars['Boolean']['input']>;
};

export type CountBucket = {
  __typename?: 'CountBucket';
  /** Number of exams; the top bucket uses this as its lower bound (label carries the '+'). */
  examCount: Scalars['Int']['output'];
  label: Scalars['String']['output'];
  share: Scalars['Float']['output'];
  students: Scalars['Int']['output'];
};

/** CoverageReport: how many positions are filled. */
export type CoverageReport = {
  __typename?: 'CoverageReport';
  positions: Scalars['Int']['output'];
  unfilled: Scalars['Int']['output'];
};

export type CsvFormat = {
  __typename?: 'CsvFormat';
  /** Column names in the order of the header line. */
  columns: Array<Scalars['String']['output']>;
  /** Field delimiter the import expects. */
  delimiter: Scalars['String']['output'];
  /** One made-up data row, cell by cell (same length as columns). */
  example: Array<Scalars['String']['output']>;
  /** Dataset key as used by /upload/dataset-csv/{name}; "joint-exam-list" for the faculty exam list. */
  name: Scalars['String']['output'];
  /** Optional German remark on the format (e.g. alternative delimiters or optional columns). */
  note?: Maybe<Scalars['String']['output']>;
  /** German title of the dataset. */
  title: Scalars['String']['output'];
};

export type DeleteJointResult = {
  __typename?: 'DeleteJointResult';
  /** imported exam rows deleted. */
  examsDeleted: Scalars['Int']['output'];
  /** external (non-ZPA) exams removed together with their plan entries. */
  externalExamsDeleted: Scalars['Int']['output'];
  /** programs whose imported exams were deleted. */
  programs: Array<Scalars['String']['output']>;
};

export type DistributionBucket = {
  __typename?: 'DistributionBucket';
  count: Scalars['Int']['output'];
  invigilators: Scalars['Int']['output'];
};

/** Status of the per-session dry-run recipient override shown on the Probeläufe page. */
export type DryRunTestMailStatus = {
  __typename?: 'DryRunTestMailStatus';
  /** The address dry-run mails currently go to (override, or the configured default). */
  current: Scalars['String']['output'];
  /** The configured default (effective testMail) that a reset falls back to. */
  default: Scalars['String']['output'];
  /** True when an override is active and deviates from the default — the GUI should show a warning banner. */
  overridden: Scalars['Boolean']['output'];
  /** The active session override, or null when none is set (the configured default is used). */
  override?: Maybe<Scalars['String']['output']>;
};

/** A student listed in several Sammellisten for the same exam. */
export type DuplicateStudentReg = {
  __typename?: 'DuplicateStudentReg';
  /** the program (Sammelliste) the registration stays in */
  keptIn: Scalars['String']['output'];
  mtknr: Scalars['String']['output'];
  name: Scalars['String']['output'];
  /** the programs (Sammellisten) it was taken out of */
  removedFrom: Array<Scalars['String']['output']>;
};

/**
 * EmailAttachmentInfo describes one uploaded attachment (without its binary data).
 * kind is e.g. "cover-page" or "invigilation-image"; key is the teacher /
 * invigilator id the attachment belongs to. The binaries themselves are uploaded
 * via the REST endpoints /upload/email-attachment and /upload/email-attachments-zip.
 */
export type EmailAttachmentInfo = {
  __typename?: 'EmailAttachmentInfo';
  contentType: Scalars['String']['output'];
  filename: Scalars['String']['output'];
  key: Scalars['String']['output'];
  kind: Scalars['String']['output'];
  size: Scalars['Int']['output'];
  uploadedAt: Scalars['Time']['output'];
};

/**
 * EmailTemplate is one editable email body template (a Markdown *.md.tmpl). The built-in
 * embedded template is the default; a stored override replaces it. The layout templates
 * (emailBaseHTML/jiraOnHTML) are not editable here.
 */
export type EmailTemplate = {
  __typename?: 'EmailTemplate';
  /** the built-in default Markdown (for preview and reset-to-default). */
  defaultMarkdown: Scalars['String']['output'];
  /** a short human-readable purpose of this email (for the GUI list; not part of the mail). */
  description: Scalars['String']['output'];
  /** true when no override is stored (the built-in default is in use). */
  isDefault: Scalars['Boolean']['output'];
  /** the effective Markdown: the stored override if any, otherwise the built-in default. */
  markdown: Scalars['String']['output'];
  /** the template's file name, e.g. "exahmEmail.md.tmpl". */
  name: Scalars['String']['output'];
  /** the variables (placeholders) this template may use, with a description and an example. */
  variables: Array<EmailTemplateVariable>;
};

/**
 * EmailTemplateFunction documents a helper function callable in every email template, e.g.
 * `jiraURL` or `plural`. The list is global (all functions are available in all templates).
 */
export type EmailTemplateFunction = {
  __typename?: 'EmailTemplateFunction';
  /** what it does, in plain language. */
  description: Scalars['String']['output'];
  /** the function name, e.g. "plural". */
  name: Scalars['String']['output'];
  /** how to call it, e.g. "{{ plural .N \"Platz\" \"Plätze\" }}". */
  usage: Scalars['String']['output'];
};

/**
 * EmailTemplatePreview is the rendered result of a (possibly not-yet-saved) template against
 * representative sample data. On a template error, `error` holds the message and html/text
 * are empty — so the GUI can show parse/exec mistakes live while editing.
 */
export type EmailTemplatePreview = {
  __typename?: 'EmailTemplatePreview';
  /** the error message if the template does not parse/execute; null on success. */
  error?: Maybe<Scalars['String']['output']>;
  /** the rendered HTML part (the shared layout is applied), for an in-GUI preview. */
  html: Scalars['String']['output'];
  /** the rendered plain-text part. */
  text: Scalars['String']['output'];
};

/**
 * EmailTemplateVariable documents one placeholder available in a template, e.g.
 * `.Teacher.Fullname`. Meant to be shown next to the editor so a non-technical user knows
 * which values exist and how to write them.
 */
export type EmailTemplateVariable = {
  __typename?: 'EmailTemplateVariable';
  /** what the value is, in plain language. */
  description: Scalars['String']['output'];
  /** the value used for this placeholder in the live preview. */
  example: Scalars['String']['output'];
  /** how to write it in the template, e.g. "{{ .Teacher.Fullname }}". */
  name: Scalars['String']['output'];
};

export type Emails = {
  __typename?: 'Emails';
  additionalExamer: Array<Scalars['String']['output']>;
  fs: Scalars['String']['output'];
  /** Recipient for the EXaHM/SEB room overview (KDP). */
  kdp: Scalars['String']['output'];
  /** Recipient for the overview of LBAs' repeat exams (Lehrbeauftragten-Beauftragte:r). */
  lbaba: Scalars['String']['output'];
  lbas: Scalars['String']['output'];
  lbasLastSemester: Scalars['String']['output'];
  profs: Scalars['String']['output'];
  /** Recipient for building-management room requests (Gebäudemanagement). */
  roomManagement: Scalars['String']['output'];
  sekr: Scalars['String']['output'];
};

export type EmailsInput = {
  additionalExamer: Array<Scalars['String']['input']>;
  fs: Scalars['String']['input'];
  kdp: Scalars['String']['input'];
  lbaba: Scalars['String']['input'];
  lbas: Scalars['String']['input'];
  lbasLastSemester: Scalars['String']['input'];
  profs: Scalars['String']['input'];
  roomManagement: Scalars['String']['input'];
  sekr: Scalars['String']['input'];
};

export type EnhancedPrimussExam = {
  __typename?: 'EnhancedPrimussExam';
  conflicts: Array<Conflict>;
  exam: PrimussExam;
  ntas: Array<Nta>;
  studentRegs: Array<EnhancedStudentReg>;
  /**
   * True for a group Plexams built itself: students enrolled in a program the exam
   * has no Sammelliste for (e.g. an IN student in the WD list), moved here from the
   * list they came with. exam.ancode is then the ZPA ancode.
   */
  withoutPrimussList: Scalars['Boolean']['output'];
};

export type EnhancedStudentReg = {
  __typename?: 'EnhancedStudentReg';
  group: Scalars['String']['output'];
  mtknr: Scalars['String']['output'];
  name: Scalars['String']['output'];
  presence: Scalars['String']['output'];
  /** Primuss ancode (per-program namespace); == the ZPA ancode only for FK07 exams */
  primussAncode: Scalars['Int']['output'];
  program: Scalars['String']['output'];
  zpaStudent?: Maybe<ZpaStudent>;
};

export type ExamDay = {
  __typename?: 'ExamDay';
  date: Scalars['Time']['output'];
};

export type ExamDurationOverride = {
  __typename?: 'ExamDurationOverride';
  ancode: Scalars['Int']['output'];
  duration: Scalars['Int']['output'];
};

export type ExamMeansAcceptance = {
  __typename?: 'ExamMeansAcceptance';
  at: Scalars['Time']['output'];
  by?: Maybe<Scalars['String']['output']>;
  note: Scalars['String']['output'];
  /** The aids or the marking changed since the acceptance: it no longer applies. */
  stale: Scalars['Boolean']['output'];
};

export type ExamMeansCheck = {
  __typename?: 'ExamMeansCheck';
  acceptance?: Maybe<ExamMeansAcceptance>;
  ancode: Scalars['Int']['output'];
  detected: ExamMeansKind;
  /** The status needs a decision (MISSING, COMPUTER, KIND_DIFFERS, NOT_IN_MEANS). */
  deviation: Scalars['Boolean']['output'];
  /** EXaHM/SEB in the exam's constraints. */
  exahm: Scalars['Boolean']['output'];
  /** The phrases that matched, as the examer wrote them. */
  hits: Array<Scalars['String']['output']>;
  inquirySentAt?: Maybe<Scalars['Time']['output']>;
  inquirySentBy?: Maybe<Scalars['String']['output']>;
  /** Our marking from the constraints as a kind (NONE, EXAHM, SEB, DIGITAL = both). */
  marked: ExamMeansKind;
  /** The status in German, for the GUI and the mails. */
  message: Scalars['String']['output'];
  /** A planned exam with a deviation and no valid acceptance. */
  open: Scalars['Boolean']['output'];
  /** The exam is to be planned and not planned by another faculty: only then a deviation is open. */
  planned: Scalars['Boolean']['output'];
  /**
   * The linked pre-planned exam has another kind than the constraints (e.g. the examer
   * changed their mind after the pre-planning). A hint only: the constraints count.
   */
  preplanDiffers: Scalars['Boolean']['output'];
  /** Kind of the linked pre-planned exam (EXaHM | SEB), null when none is linked. */
  preplanKind?: Maybe<Scalars['String']['output']>;
  seb: Scalars['Boolean']['output'];
  status: ExamMeansStatus;
  zpaExam: ZpaExam;
};

export type ExamMeansCheckOverview = {
  __typename?: 'ExamMeansCheckOverview';
  examsTotal: Scalars['Int']['output'];
  /** Exams (ZPA, not withdrawn) with any aids entered. */
  examsWithMeans: Scalars['Int']['output'];
  /** Every exam that is digital by its aids or by our marking (status OK included). */
  items: Array<ExamMeansCheck>;
  /** Number of open deviations. */
  open: Scalars['Int']['output'];
};

/** What the aids say about the exam form. */
export enum ExamMeansKind {
  /** A computer is used (own laptop, provided PC) but no digital exam is named. */
  Computer = 'COMPUTER',
  /** A digital exam; neither EXaHM nor SEB is named (or both are). */
  Digital = 'DIGITAL',
  Exahm = 'EXAHM',
  /** Nothing in the aids points to a computer. */
  None = 'NONE',
  /** SEB, Safe Exam Browser, HMEB or a Moodle exam. */
  Seb = 'SEB'
}

export enum ExamMeansStatus {
  /** The aids name a computer but no digital exam, we plan it on paper. */
  Computer = 'COMPUTER',
  /** The aids name EXaHM and we plan SEB, or the other way round. */
  KindDiffers = 'KIND_DIFFERS',
  /** The aids name a digital exam, we plan it on paper. */
  Missing = 'MISSING',
  /** We plan EXaHM/SEB, the aids say nothing digital. */
  NotInMeans = 'NOT_IN_MEANS',
  /** We plan EXaHM/SEB, the examer entered no aids at all (no deviation). */
  NoMeans = 'NO_MEANS',
  /** Aids and marking agree. */
  Ok = 'OK'
}

/** ExamPair is a pair of exams with display info (for canShareSlot lists/suggestions). */
export type ExamPair = {
  __typename?: 'ExamPair';
  ancode1: Scalars['Int']['output'];
  ancode2: Scalars['Int']['output'];
  mainExamer1: Scalars['String']['output'];
  mainExamer2: Scalars['String']['output'];
  module1: Scalars['String']['output'];
  module2: Scalars['String']['output'];
};

/** One exam I plan for an examer, for the planning info email (no slot/date). */
export type ExamPlanningMailExam = {
  __typename?: 'ExamPlanningMailExam';
  ancode: Scalars['Int']['output'];
  constraints?: Maybe<Constraints>;
  /** Human-readable exam type (ZPA full name). */
  examType: Scalars['String']['output'];
  /**
   * An open deviation between the exam's aids (Hilfsmittel) and our EXaHM/SEB marking, as a
   * German sentence for the mail; null when there is none (see examMeansCheck).
   */
  meansHint?: Maybe<Scalars['String']['output']>;
  module: Scalars['String']['output'];
};

export type ExamPlanningMailRecipient = {
  __typename?: 'ExamPlanningMailRecipient';
  /** withExams = I plan at least one of their exams; fk07NoExams = FK07 examer I plan nothing for. */
  category: Scalars['String']['output'];
  /** The exams I plan for this examer (empty for fk07NoExams). */
  exams: Array<ExamPlanningMailExam>;
  teacher: Teacher;
};

/** Detailed outcome of an EXaHM/SEB phase run. */
export type ExamRoomsPhaseDetail = {
  __typename?: 'ExamRoomsPhaseDetail';
  /** the assumptions of the run, as German sentences for display. */
  assumptions: Array<Scalars['String']['output']>;
  /**
   * largest SEB overflow of a start time that stays in the T-building and uses the
   * reserve (generation config tbauBorrowSeats).
   */
  borrowSeats: Scalars['Int']['output'];
  /** SEB seats in the R-building labs, the limit for SEB overflow at one start time. */
  rbauSebSeats: Scalars['Int']['output'];
  /** share of every T-building room kept free (percent). */
  reductionPercent: Scalars['Int']['output'];
  /** true when the room proposal was saved as generated pre-planned rooms. */
  roomsSaved: Scalars['Boolean']['output'];
  /** every start time that holds an EXaHM/SEB exam or has T-building rooms booked, chronological. */
  slots: Array<ExamRoomsPhaseSlot>;
  /**
   * things the planner should look at (German sentences): a booking that does not
   * cover an exam's Vor-/Nachlauf, rooms occupied twice over time. Not hard violations.
   */
  warnings: Array<Scalars['String']['output']>;
};

export type ExamRoomsPhaseExam = {
  __typename?: 'ExamRoomsPhaseExam';
  ancode: Scalars['Int']['output'];
  /** started at an earlier time and still holds its rooms here (long Nachlauf). */
  carriedOver: Scalars['Boolean']['output'];
  /** its time was fixed before the run (locked in the plan), not chosen by it. */
  fixed: Scalars['Boolean']['output'];
  /** EXAHM or SEB */
  kind: Scalars['String']['output'];
  mainExamer: Scalars['String']['output'];
  module: Scalars['String']['output'];
  rbauSeats: Scalars['Int']['output'];
  /** how many of its T-building seats come from the reserve (already contained in rooms). */
  reserveSeats: Scalars['Int']['output'];
  rooms: Array<ExamRoomsPhaseRoomSeats>;
  /** the time the exam needs its rooms: start minus Vorlauf until end plus Nachlauf. */
  roomsFrom: Scalars['Time']['output'];
  roomsUntil: Scalars['Time']['output'];
  seats: Scalars['Int']['output'];
};

export type ExamRoomsPhaseRoom = {
  __typename?: 'ExamRoomsPhaseRoom';
  exahm: Scalars['Boolean']['output'];
  exams: Array<ExamRoomsPhaseSeats>;
  name: Scalars['String']['output'];
  /** how many of the used seats come from the reserve, i.e. lie above usableSeats. */
  reserveUsed: Scalars['Int']['output'];
  seats: Scalars['Int']['output'];
  seb: Scalars['Boolean']['output'];
  usableSeats: Scalars['Int']['output'];
  used: Scalars['Int']['output'];
};

export type ExamRoomsPhaseRoomSeats = {
  __typename?: 'ExamRoomsPhaseRoomSeats';
  room: Scalars['String']['output'];
  seats: Scalars['Int']['output'];
};

/** The kept report of an EXaHM/SEB phase run. */
export type ExamRoomsPhaseRun = {
  __typename?: 'ExamRoomsPhaseRun';
  /** when the run finished. */
  finishedAt: Scalars['Time']['output'];
  /** the report as the run sent it, except for conflicts and resolvedConflicts: they are not kept and are always empty here. */
  report: ExamScheduleReport;
  /** display name of whoever started the run; empty when unknown. */
  startedBy: Scalars['String']['output'];
};

export type ExamRoomsPhaseSeats = {
  __typename?: 'ExamRoomsPhaseSeats';
  ancode: Scalars['Int']['output'];
  seats: Scalars['Int']['output'];
};

export type ExamRoomsPhaseSlot = {
  __typename?: 'ExamRoomsPhaseSlot';
  exahmUsed: Scalars['Int']['output'];
  exams: Array<ExamRoomsPhaseExam>;
  /** SEB seats that go to the R-building labs. */
  rbauUsed: Scalars['Int']['output'];
  /** SEB seats taken from the T-building reserve (part of tbauUsed and sebTbauUsed, on top of tbauUsable). */
  reserveUsed: Scalars['Int']['output'];
  rooms: Array<ExamRoomsPhaseRoom>;
  sebTbauUsed: Scalars['Int']['output'];
  starttime: Scalars['Time']['output'];
  /** usable booked T-building seats (after the reduction), every room once. */
  tbauUsable: Scalars['Int']['output'];
  /** T-building seats taken by EXaHM and SEB exams together. */
  tbauUsed: Scalars['Int']['output'];
};

/** State of the EXaHM/SEB room phase (phase A) relative to phase B. */
export type ExamRoomsPhaseState = {
  __typename?: 'ExamRoomsPhaseState';
  /** planned > 0 and every planned EXaHM/SEB exam is frozen — safe to run phase B. */
  allFixed: Scalars['Boolean']['output'];
  /** of those, how many are frozen (phaseFixed) so phase B leaves them untouched. */
  fixed: Scalars['Int']['output'];
  /** planned EXaHM/SEB exams (have a plan entry — the set the room phase freezes). */
  planned: Scalars['Int']['output'];
};

/**
 * ExamScheduleConflict is a conflict in the CURRENT plan: two exams a student is
 * registered in that ended up close in time, aggregated over all affected students. A
 * conflict is only meaningful per student — the per-student acceptance lives on
 * affectedStudents.
 */
export type ExamScheduleConflict = {
  __typename?: 'ExamScheduleConflict';
  /** the affected students (registered in both); acceptance is set per student here. */
  affectedStudents: Array<ConflictStudent>;
  ancode1: Scalars['Int']['output'];
  ancode2: Scalars['Int']['output'];
  /** true if the pair is declared can-share-slot. */
  canShareSlot: Scalars['Boolean']['output'];
  /**
   * status relative to the currently saved plan, only set in a generation report: "new"
   * (not in the saved plan), "worse"/"better" (proximity changed), "unchanged", or
   * "resolved" (was in the saved plan, gone now). Empty outside a diff context.
   */
  diffStatus: Scalars['String']['output'];
  /** the study groups exam 1 is offered for (e.g. ["IF2A"]). */
  groups1: Array<Scalars['String']['output']>;
  groups2: Array<Scalars['String']['output']>;
  /** true if BOTH exams are external (planned by another faculty): information only. */
  infoOnly: Scalars['Boolean']['output'];
  /** true if exam 1 is a repeater exam. */
  isRepeaterExam1: Scalars['Boolean']['output'];
  isRepeaterExam2: Scalars['Boolean']['output'];
  /** exam 1's campus/location (empty = default campus Lothstraße). */
  location1: Scalars['String']['output'];
  location2: Scalars['String']['output'];
  mainExamer1: Scalars['String']['output'];
  mainExamer2: Scalars['String']['output'];
  module1: Scalars['String']['output'];
  module2: Scalars['String']['output'];
  /** worst time proximity across affected students: OVERLAP | TOO_CLOSE | SAME_DAY. */
  proximity: Scalars['String']['output'];
  /** the planned slot of exam 1. */
  slot1: Slot;
  slot2: Slot;
  /** number of students registered in both, in the plan. */
  studentCount: Scalars['Int']['output'];
};

/** Quality report of a generated (or current) exam schedule. */
export type ExamScheduleDiagnostics = {
  __typename?: 'ExamScheduleDiagnostics';
  further: Scalars['Int']['output'];
  /** Peak number of exams sharing a single start time. */
  maxExamsAt: Scalars['Int']['output'];
  /** Peak concurrent seats across all start times. */
  maxSeatsAt: Scalars['Int']['output'];
  nextDay: Scalars['Int']['output'];
  /** Two of a student's exams overlap in time (a hard violation — should be 0). */
  overlaps: Scalars['Int']['output'];
  pairs: Scalars['Int']['output'];
  sameDay: Scalars['Int']['output'];
  slotsOverThreshold: Scalars['Int']['output'];
  /** Distinct start times holding at least one of our exams. */
  starttimesUsed: Scalars['Int']['output'];
  students: Scalars['Int']['output'];
  studentsWithSameDay: Scalars['Int']['output'];
  studentsWithTooClose: Scalars['Int']['output'];
  /** Two of a student's exams are directly consecutive / too close in time. */
  tooClose: Scalars['Int']['output'];
  within3: Scalars['Int']['output'];
  worstStudentPenalty: Scalars['Float']['output'];
};

/** An exam whose time in a generation run differs from the saved plan. */
export type ExamScheduleMove = {
  __typename?: 'ExamScheduleMove';
  ancode: Scalars['Int']['output'];
  /** time in the saved plan; null when the exam had none yet. */
  from?: Maybe<Scalars['Time']['output']>;
  mainExamer: Scalars['String']['output'];
  /** module and main examer of the exam, for display (empty when unknown). */
  module: Scalars['String']['output'];
  /** time in this run; null when the run left the exam unplaced. */
  to?: Maybe<Scalars['Time']['output']>;
};

export type ExamScheduleReport = {
  __typename?: 'ExamScheduleReport';
  /**
   * conflicts of the generated schedule (to review/rate, also on a dry run). Each
   * carries a diffStatus relative to the saved plan (new/worse/better/unchanged).
   */
  conflicts: Array<ExamScheduleConflict>;
  cost: Scalars['Float']['output'];
  costByConstraint: Array<ConstraintCost>;
  diagnostics: ExamScheduleDiagnostics;
  /**
   * EXaHM/SEB exams (ancodes) that carry an NTA. Their NTA time extension is not
   * gated against the Anny booking window (the NTA student is seated in a separate
   * NTA room booked later at room planning) — this is the reminder to book that room.
   */
  exahmNtaAncodes: Array<Scalars['Int']['output']>;
  fixed: Scalars['Int']['output'];
  hardViolations: Array<Scalars['String']['output']>;
  iterations: Scalars['Int']['output'];
  /**
   * exams whose time in this run differs from the saved plan (also on a dry run, so the
   * consequences of a change can be seen before anything is written), ordered by the
   * new time. Exams with a fixed time never show up here.
   */
  moves: Array<ExamScheduleMove>;
  placed: Scalars['Int']['output'];
  /** conflicts that were in the saved plan but are gone in the generated one (diffStatus "resolved"). */
  resolvedConflicts: Array<ExamScheduleConflict>;
  /**
   * EXaHM/SEB phase only: what the run decided in detail -- which exam at which
   * time in which T-building room, and the assumptions behind it. Null for the
   * ordinary schedule run.
   */
  roomsPhase?: Maybe<ExamRoomsPhaseDetail>;
  /** the seed used — pass it back to reproduce this exact plan. */
  seed: Scalars['Int']['output'];
  stoppedEarly: Scalars['Boolean']['output'];
  units: Scalars['Int']['output'];
  unplaced: Scalars['Int']['output'];
  unplacedAncodes: Array<Scalars['Int']['output']>;
  /** why each unplaced exam could not be scheduled (empty when everything was placed). */
  unplacedReasons: Array<UnplacedExamReason>;
  written: Scalars['Boolean']['output'];
};

export type ExamSpreadStatistics = {
  __typename?: 'ExamSpreadStatistics';
  /** Share (%) of multi-exam students whose tightest gap is two consecutive days (0 free days). */
  adjacentDayShare: Scalars['Float']['output'];
  /**
   * freeDayShare over ALL students incl. the excluded outliers — for a 'barely
   * differs' note; equals freeDayShare when there are no outliers.
   */
  allFreeDayShare: Scalars['Float']['output'];
  avgExamsPerStudent: Scalars['Float']['output'];
  /** Average, over multi-exam students, of their SMALLEST free-days-between-exams (same day = -1, overlap = -2). */
  avgMinFreeDays: Scalars['Float']['output'];
  /** Carter-style proximity index averaged per multi-exam student (lower = better); the objective the solver minimizes. */
  avgProximityCost: Scalars['Float']['output'];
  /** Per study program breakdown, most students first. */
  byProgram: Array<ProgramSpread>;
  /** Share (%) of multi-exam students with a real overlap/too-close conflict (should be 0). */
  conflictShare: Scalars['Float']['output'];
  /** Students grouped by how many exams they have. */
  examCountBuckets: Array<CountBucket>;
  /** The travel/break buffer (minutes) below which two exams count as an overlap. */
  examGapMinutes: Scalars['Int']['output'];
  /** Students excluded here because they have more than maxRegularNonRepeatExams non-repeat exams (repeat-heavy outliers). */
  excludedStudentCount: Scalars['Int']['output'];
  /** Share (%) of multi-exam students who have >= 1 free day between ALL consecutive exams. */
  freeDayShare: Scalars['Float']['output'];
  maxExamsPerStudent: Scalars['Int']['output'];
  /** The non-repeat-exam cap for the in-scope population (6 = the most possible in a normal semester). */
  maxRegularNonRepeatExams: Scalars['Int']['output'];
  medianMinFreeDays: Scalars['Float']['output'];
  /**
   * Students with at least one ratable gap (>= 2 exams, after dropping spurious
   * foreign-foreign / same-slot pairs); denominator of the shares.
   */
  multiExamStudentCount: Scalars['Int']['output'];
  /** The same-day start-to-start threshold (minutes) below which two exams count as too close. */
  notTooCloseMinutes: Scalars['Int']['output'];
  /** All consecutive-exam gaps grouped by proximity class. */
  pairBuckets: Array<SpreadBucket>;
  /** Share (%) of multi-exam students who have two exams on the same day. */
  sameDayShare: Scalars['Float']['output'];
  /** Students grouped by their WORST (tightest) consecutive-exam gap. */
  studentBuckets: Array<SpreadBucket>;
  /** Students in scope with at least one exam placed within the exam period. */
  studentCount: Scalars['Int']['output'];
  /** Students who still have at least one not-yet-placed exam (coverage caveat). */
  studentsWithUnplannedExams: Scalars['Int']['output'];
  /** Number of students with three or more exam sittings on a single day. */
  threeExamsOneDayCount: Scalars['Int']['output'];
  /** Total placed exam registrations counted across all students in scope. */
  totalPlannedExams: Scalars['Int']['output'];
  /** The most tightly-scheduled students, for GUI drill-down (not part of the aggregate PDF). */
  worstStudents: Array<WorstStudent>;
};

/**
 * ExamTime is the time span of one exam an invigilator is the main examer of:
 * from the start time of the slot until the end time (start + maxDuration of the
 * exam, i.e. the longest exam in the slot including NTA extensions).
 */
export type ExamTime = {
  __typename?: 'ExamTime';
  from: Scalars['Time']['output'];
  until: Scalars['Time']['output'];
};

export type ExamTimeChange = {
  __typename?: 'ExamTimeChange';
  ancode: Scalars['Int']['output'];
  id: Scalars['Int']['output'];
  mainExamer?: Maybe<Scalars['String']['output']>;
  module?: Maybe<Scalars['String']['output']>;
  newLocked: Scalars['Boolean']['output'];
  /** The time after the change; null when an undo took the exam out of the plan. */
  newStarttime?: Maybe<Scalars['Time']['output']>;
  oldLocked: Scalars['Boolean']['output'];
  /** The time before the change; null when the exam had no time. */
  oldStarttime?: Maybe<Scalars['Time']['output']>;
  /** setExamTime | fixExamTime | undo */
  operation: Scalars['String']['output'];
  time: Scalars['Time']['output'];
  /** Not undone yet and the exam still sits where this change put it. */
  undoable: Scalars['Boolean']['output'];
  /** For an undo: the change it reverted. */
  undoesId?: Maybe<Scalars['Int']['output']>;
  undoneAt?: Maybe<Scalars['Time']['output']>;
  undoneBy?: Maybe<Scalars['String']['output']>;
  /** Who made the change (mail address on the server, operator.* locally). */
  user?: Maybe<Scalars['String']['output']>;
};

export type ExamWithRegsAndRooms = {
  __typename?: 'ExamWithRegsAndRooms';
  exam: PlannedExam;
  normalRegsMtknr: Array<Scalars['String']['output']>;
  ntasInAloneRooms: Array<Nta>;
  ntasInNormalRooms: Array<Nta>;
  rooms: Array<PlannedRoom>;
};

export type ExamerInPlan = {
  __typename?: 'ExamerInPlan';
  mainExamer: Scalars['String']['output'];
  mainExamerID: Scalars['Int']['output'];
};

export type Fk07Program = {
  __typename?: 'FK07Program';
  name: Scalars['String']['output'];
};

/**
 * FairnessDistribution: per-invigilator count histogram for one kind (reserve/nta).
 * buckets reads as "count:invigilators", e.g. count 1 / invigilators 48.
 */
export type FairnessDistribution = {
  __typename?: 'FairnessDistribution';
  buckets: Array<DistributionBucket>;
  kind: Scalars['String']['output'];
  max: Scalars['Int']['output'];
  total: Scalars['Int']['output'];
};

export type GenerateAssembledExamsResult = {
  __typename?: 'GenerateAssembledExamsResult';
  /** what changed vs the previously cached assembled exams (empty = nothing changed). */
  changes: Array<AssembledExamsChange>;
  /** the new state (dirty=false). */
  state: AssembledExamsState;
  /** the students fetched from the ZPA before generating (e-mail addresses). */
  zpaStudents: ZpaStudentsFetch;
};

export type GeneratePreparationResult = {
  __typename?: 'GeneratePreparationResult';
  assembledExams: GenerateAssembledExamsResult;
  studentRegs: GenerateStudentRegsResult;
};

export type GenerateStudentRegsResult = {
  __typename?: 'GenerateStudentRegsResult';
  state: StudentRegsState;
  /** number of students with planned registrations after the (re)generation. */
  studentCount: Scalars['Int']['output'];
};

export type GenerationConfig = {
  __typename?: 'GenerationConfig';
  endTemp: Scalars['Float']['output'];
  /** spread: two exams of a student directly consecutive on the same day (very bad). */
  examAdjacent: Scalars['Float']['output'];
  /** attract: pull small exams of the same examer close together. */
  examAttract: Scalars['Float']['output'];
  /** 0 = tiered/grid-equivalent same-day cost; >0 = continuous falloff time constant (minutes) for finer start times. */
  examClosenessFalloffMin: Scalars['Float']['output'];
  /**
   * Terminplan, correction time at the end: an exam in the last
   * examCorrectionEndDays exam days costs seats^1.5 times this weight, rising to
   * the last day, so small exams go to the end. 0 = off. Always set when read
   * (default 3); nullable like examCorrectionExamer.
   */
  examCorrectionEnd?: Maybe<Scalars['Float']['output']>;
  /**
   * Terminplan: how many exam days at the end of the period count as late
   * (correction-end term and the generation report). 0 = off. Always set when read (default 5).
   */
  examCorrectionEndDays?: Maybe<Scalars['Int']['output']>;
  /**
   * Terminplan, correction load per examer: for every pair of exams of the same
   * examer, seats·seats·lateness·lateness (lateness 0 on the first, 1 on the last
   * exam day) times this weight. One exam at the end pulls the examer's other
   * exams as far forward as possible. 0 = off. Always set when read (default 3);
   * nullable so that a stored 0 can be told from a config that predates the field.
   */
  examCorrectionExamer?: Maybe<Scalars['Float']['output']>;
  /** extra penalty for a same-day student pair across campuses (travel gap). */
  examCrossCampus: Scalars['Float']['output'];
  /** spread across days: DayFactor · 24 / hours between the two exams. */
  examDayFactor: Scalars['Float']['output'];
  /** per empty start time between two occupied ones on the same day (bad for invigilation). */
  examHole: Scalars['Float']['output'];
  /** soft seat threshold per start time for the slot-load term. */
  examLoadThreshold: Scalars['Int']['output'];
  /**
   * parallel sections (Züge: same module, same program): per start time apart on
   * the same day; another day costs at least 6×. 0 in a stored config = default.
   */
  examParallelSections: Scalars['Float']['output'];
  /** down-weight applied to (likely) repeat-exam conflict pairs (0..1). */
  examRepeatFactor: Scalars['Float']['output'];
  /** spread: two exams of a student on the same day but not consecutive. */
  examSameDay: Scalars['Float']['output'];
  /** even distribution: convex penalty on the seat load per start time. */
  examSlotLoad: Scalars['Float']['output'];
  /** per unused booked T-building seat in the EXaHM/SEB room phase (phase A only). */
  examTbauFill: Scalars['Float']['output'];
  /** penalty per unplaced exam (dominant — keep very high so all exams get placed). */
  examUnplaced: Scalars['Float']['output'];
  /** convex term protecting the least well-spread student (+ WorstCase · P²). */
  examWorstCase: Scalars['Float']['output'];
  iterations: Scalars['Int']['output'];
  maxSpanHours: Scalars['Float']['output'];
  /** Pre-plan (SEB/EXaHM): usable fraction of a slot's booked Anny seats (1.0 = fill completely). */
  preplanCapacityFactor: Scalars['Float']['output'];
  /** Room plan: penalty per seat an exam's free-seat buffer falls short (do not pack rooms full). */
  roomBuffer: Scalars['Float']['output'];
  /** Room plan: penalty per seat whose room differs from the saved plan on a re-run (warm start). */
  roomChurn: Scalars['Float']['output'];
  /** Room plan: penalty per distinct room used overall (compaction — request/open fewer rooms). */
  roomCompaction: Scalars['Float']['output'];
  /**
   * Room plan (summer): clock hour up to which a slot start is 'cool' (lateness
   * 0); later starts get lateness = start − baseline.
   */
  roomHeatBaselineHour: Scalars['Float']['output'];
  /** Room plan (summer): penalty per (floor × lateness × seat) in own rooms — later = lower floor. */
  roomHeatFloor: Scalars['Float']['output'];
  /** Room plan: whether/how the summer heat constraints apply (default AUTO by semester). */
  roomHeatMode: RoomHeatConstraintMode;
  /** Room plan: penalty per extra room an exam is split across (keep an exam together). */
  roomSplit: Scalars['Float']['output'];
  /** Room plan: penalty per unplaced seat (dominant — keep very high so everyone gets a room). */
  roomUnplaced: Scalars['Float']['output'];
  /** Terminplan: how strictly the window is enforced — HARD (domain restriction, default) or SOFT (penalty). */
  slotTimeEnforcement: SlotTimeConstraintEnforcement;
  /**
   * Terminplan (summer): mild 'earlier is better' pull below the cutoff (per
   * registration, per hour later than the day's first slot). 0 = use default.
   */
  slotTimeGradientWeight: Scalars['Float']['output'];
  /** Terminplan: whether/how the start-time window applies (default AUTO by semester). */
  slotTimeMode: SlotTimeConstraintMode;
  /**
   * Terminplan (summer): exams must not start after this (HH:MM), e.g. 14:00
   * (non-climatised rooms get too hot in the afternoon).
   */
  slotTimeSummerLatest: Scalars['String']['output'];
  /**
   * Terminplan: SOFT-mode window penalty (per registration, per hour outside the
   * window). Unused in HARD mode. 0 = use default.
   */
  slotTimeWeight: Scalars['Float']['output'];
  /** Terminplan (winter): exams must not start before this (HH:MM), e.g. 10:00. */
  slotTimeWinterEarliest: Scalars['String']['output'];
  startTemp: Scalars['Float']['output'];
  /**
   * EXaHM/SEB phase: a SEB overflow of at most this many seats per start time
   * stays in the T-building and takes seats from the reserve
   * (tbauReductionPercent) instead of going to the R-building -- at most half of a
   * room's reserve. 0 = every overflow goes to the R-building. Always set when
   * read (default 3); nullable for the same reason as tbauReductionPercent.
   */
  tbauBorrowSeats?: Maybe<Scalars['Int']['output']>;
  /**
   * T-building rooms: share of every room's seats (in percent, 0-90) kept free
   * because computers are broken. Applies to the EXaHM/SEB phase and to room
   * planning. Always set when read (default 10); nullable only so that a stored 0
   * can be told from a config that predates the field.
   */
  tbauReductionPercent?: Maybe<Scalars['Int']['output']>;
  /** allowed deviation (minutes) from an invigilator's target workload. */
  toleranceMin: Scalars['Int']['output'];
  weightBeyondTolerance: Scalars['Float']['output'];
  weightCoverage: Scalars['Float']['output'];
  weightDaySpan: Scalars['Float']['output'];
  weightDistribution: Scalars['Float']['output'];
  weightMaxDays: Scalars['Float']['output'];
  weightMinuteBalance: Scalars['Float']['output'];
  weightOverTargetFactor: Scalars['Float']['output'];
  weightPreferExamDays: Scalars['Float']['output'];
};

export type GenerationConfigInput = {
  endTemp: Scalars['Float']['input'];
  examAdjacent: Scalars['Float']['input'];
  examAttract: Scalars['Float']['input'];
  examClosenessFalloffMin: Scalars['Float']['input'];
  /** optional; omitted = keep the stored value. */
  examCorrectionEnd?: InputMaybe<Scalars['Float']['input']>;
  /** optional; omitted = keep the stored value. */
  examCorrectionEndDays?: InputMaybe<Scalars['Int']['input']>;
  /** optional; omitted = keep the stored value. */
  examCorrectionExamer?: InputMaybe<Scalars['Float']['input']>;
  examCrossCampus: Scalars['Float']['input'];
  examDayFactor: Scalars['Float']['input'];
  examHole: Scalars['Float']['input'];
  examLoadThreshold: Scalars['Int']['input'];
  /** optional: omitted or 0 = tuned default. */
  examParallelSections?: InputMaybe<Scalars['Float']['input']>;
  examRepeatFactor: Scalars['Float']['input'];
  examSameDay: Scalars['Float']['input'];
  examSlotLoad: Scalars['Float']['input'];
  examTbauFill: Scalars['Float']['input'];
  examUnplaced: Scalars['Float']['input'];
  examWorstCase: Scalars['Float']['input'];
  iterations: Scalars['Int']['input'];
  maxSpanHours: Scalars['Float']['input'];
  preplanCapacityFactor: Scalars['Float']['input'];
  roomBuffer: Scalars['Float']['input'];
  roomChurn: Scalars['Float']['input'];
  roomCompaction: Scalars['Float']['input'];
  roomHeatBaselineHour: Scalars['Float']['input'];
  roomHeatFloor: Scalars['Float']['input'];
  roomHeatMode: RoomHeatConstraintMode;
  roomSplit: Scalars['Float']['input'];
  roomUnplaced: Scalars['Float']['input'];
  slotTimeEnforcement: SlotTimeConstraintEnforcement;
  slotTimeGradientWeight: Scalars['Float']['input'];
  slotTimeMode: SlotTimeConstraintMode;
  slotTimeSummerLatest: Scalars['String']['input'];
  slotTimeWeight: Scalars['Float']['input'];
  slotTimeWinterEarliest: Scalars['String']['input'];
  startTemp: Scalars['Float']['input'];
  /** optional so that an older client keeps working; omitted = keep the stored value. */
  tbauBorrowSeats?: InputMaybe<Scalars['Int']['input']>;
  /** optional so that an older client keeps working; omitted = keep the stored value. */
  tbauReductionPercent?: InputMaybe<Scalars['Int']['input']>;
  toleranceMin: Scalars['Int']['input'];
  weightBeyondTolerance: Scalars['Float']['input'];
  weightCoverage: Scalars['Float']['input'];
  weightDaySpan: Scalars['Float']['input'];
  weightDistribution: Scalars['Float']['input'];
  weightMaxDays: Scalars['Float']['input'];
  weightMinuteBalance: Scalars['Float']['input'];
  weightOverTargetFactor: Scalars['Float']['input'];
  weightPreferExamDays: Scalars['Float']['input'];
};

/** Something that keeps a person from reaching the portal, or lets a login be the wrong person. */
export type IdentityProblem = {
  __typename?: 'IdentityProblem';
  /** The address involved, if any. */
  email: Scalars['String']['output'];
  /** Whether the person is main examiner of an exam in the active semester. */
  hasExams: Scalars['Boolean']['output'];
  kind: IdentityProblemKind;
  teacherID: Scalars['Int']['output'];
  teacherName: Scalars['String']['output'];
};

export enum IdentityProblemKind {
  /** An alias points to a person who is in no recent teacher mirror. */
  AliasUnknownTeacher = 'ALIAS_UNKNOWN_TEACHER',
  /** The ZPA address is not an @hm.edu address, so the SSO login cannot match it. */
  ExternalAddress = 'EXTERNAL_ADDRESS',
  /** The person has exams but no e-mail address in ZPA. */
  NoAddress = 'NO_ADDRESS',
  /** Several ZPA persons share the address; the login would be all of them. */
  SharedAddress = 'SHARED_ADDRESS'
}

export type ImportJointResult = {
  __typename?: 'ImportJointResult';
  /** new non-ZPA exams created (non-FK07, not existing yet). */
  examsCreated: Scalars['Int']['output'];
  /** non-FK07 exams that already existed (kept with their ancode). */
  examsExisting: Scalars['Int']['output'];
  /** total exam rows imported into the joint_<program> collections. */
  examsImported: Scalars['Int']['output'];
  /** assembled exams of the imported programs removed because they are no longer in the CSV (or flipped to FK07). */
  examsRemoved: Scalars['Int']['output'];
  /** FK07 exams skipped (they exist as ZPA exams, only linked). */
  examsSkippedFK07: Scalars['Int']['output'];
  /** programs (Studiengruppen) found in the CSV. */
  programs: Array<Scalars['String']['output']>;
};

export type Inquiry = {
  __typename?: 'Inquiry';
  closedAt?: Maybe<Scalars['Time']['output']>;
  closedBy?: Maybe<Scalars['String']['output']>;
  deadline?: Maybe<Scalars['Time']['output']>;
  intro: Scalars['String']['output'];
  kind: InquiryKind;
  /** Examiners who said there is nothing to report. */
  nothingToReport: Scalars['Int']['output'];
  openSubmissions: Scalars['Int']['output'];
  openedAt?: Maybe<Scalars['Time']['output']>;
  openedBy?: Maybe<Scalars['String']['output']>;
  semester: Scalars['String']['output'];
  state: InquiryState;
  /** Number of submissions, and of those not yet looked at. */
  submissions: Scalars['Int']['output'];
};

export type InquiryActivity = {
  __typename?: 'InquiryActivity';
  action: Scalars['String']['output'];
  actor: Scalars['String']['output'];
  at: Scalars['Time']['output'];
  changes: Array<InquiryActivityChange>;
  channel: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  kind: InquiryKind;
  label: Scalars['String']['output'];
  revision?: Maybe<Scalars['Int']['output']>;
  semester: Scalars['String']['output'];
  submissionID?: Maybe<Scalars['Int']['output']>;
  teacherID: Scalars['Int']['output'];
  teacherName: Scalars['String']['output'];
};

export type InquiryActivityChange = {
  __typename?: 'InquiryActivityChange';
  field: Scalars['String']['output'];
  new: Scalars['String']['output'];
  old: Scalars['String']['output'];
};

export type InquiryInboxEntry = {
  __typename?: 'InquiryInboxEntry';
  kind: InquiryKind;
  open: Scalars['Int']['output'];
  semester: Scalars['String']['output'];
};

export type InquiryInput = {
  deadline?: InputMaybe<Scalars['Time']['input']>;
  intro: Scalars['String']['input'];
};

export enum InquiryKind {
  Constraints = 'CONSTRAINTS',
  DraftFeedback = 'DRAFT_FEEDBACK',
  ExamsToPlan = 'EXAMS_TO_PLAN',
  Invigilation = 'INVIGILATION',
  Preplan = 'PREPLAN'
}

export enum InquiryReviewState {
  Applied = 'APPLIED',
  AppliedModified = 'APPLIED_MODIFIED',
  Done = 'DONE',
  /** new or changed since a planner last looked at it */
  Open = 'OPEN',
  Rejected = 'REJECTED'
}

export enum InquiryState {
  Closed = 'CLOSED',
  Draft = 'DRAFT',
  Open = 'OPEN'
}

export type InquirySubmission = {
  __typename?: 'InquirySubmission';
  /** WEB or TOKEN. */
  channel: Scalars['String']['output'];
  createdBy: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  kind: InquiryKind;
  preplan?: Maybe<PreplanEntry>;
  /** The pre-exam the entry became; null when the planners deleted it. */
  preplanExamID?: Maybe<Scalars['Int']['output']>;
  review: InquiryReviewState;
  reviewNote: Scalars['String']['output'];
  /** The entry as a planner last reviewed it -- for the comparison. */
  reviewedPreplan?: Maybe<PreplanEntry>;
  reviewedRevision?: Maybe<Scalars['Int']['output']>;
  revision: Scalars['Int']['output'];
  submittedAt: Scalars['Time']['output'];
  submittedBy: Scalars['String']['output'];
  teacherID: Scalars['Int']['output'];
  teacherName: Scalars['String']['output'];
  withdrawn: Scalars['Boolean']['output'];
};

export type Invigilation = {
  __typename?: 'Invigilation';
  duration: Scalars['Int']['output'];
  invigilatorID: Scalars['Int']['output'];
  isReserve: Scalars['Boolean']['output'];
  isSelfInvigilation: Scalars['Boolean']['output'];
  prePlanned: Scalars['Boolean']['output'];
  roomName?: Maybe<Scalars['String']['output']>;
  slot: Slot;
};

/**
 * InvigilationReport is the structured outcome of an invigilation generation run,
 * mirroring the textual report. It is delivered once on the final RESULT line of
 * the assignInvigilations subscription (also for dryRun, where nothing is
 * written to the database).
 */
export type InvigilationReport = {
  __typename?: 'InvigilationReport';
  balance: BalanceReport;
  coverage: CoverageReport;
  fairness: Array<FairnessDistribution>;
  iterations: Scalars['Int']['output'];
  iterationsRun: Scalars['Int']['output'];
  minutes: MinutesReport;
  outliers: Array<InvigilatorOutlier>;
  seed: Scalars['Int']['output'];
  softCost: SoftCostReport;
  stoppedEarly: Scalars['Boolean']['output'];
};

export type InvigilationSlot = {
  __typename?: 'InvigilationSlot';
  reserve?: Maybe<Teacher>;
  /** true if the reserve invigilation in this slot is pre-planned (fixed). */
  reservePrePlanned: Scalars['Boolean']['output'];
  roomsWithInvigilators: Array<RoomWithInvigilator>;
};

/**
 * InvigilationTimeWindow restricts, for one calendar date, the times an
 * invigilator may invigilate. An assigned invigilation must start no earlier than
 * from (if set) and end no later than until (if set). The check is sub-slot
 * granular and NTA-aware, since the end time includes the room's (possibly
 * NTA-extended) duration.
 */
export type InvigilationTimeWindow = {
  __typename?: 'InvigilationTimeWindow';
  date: Scalars['Time']['output'];
  from?: Maybe<Scalars['Time']['output']>;
  until?: Maybe<Scalars['Time']['output']>;
};

/** date is the calendar day; from/until are clock times on that day (at least one of from/until must be set). */
export type InvigilationTimeWindowInput = {
  date: Scalars['Time']['input'];
  from?: InputMaybe<Scalars['Time']['input']>;
  until?: InputMaybe<Scalars['Time']['input']>;
};

export type InvigilationTodos = {
  __typename?: 'InvigilationTodos';
  invigilatorCount: Scalars['Int']['output'];
  invigilators: Array<Invigilator>;
  sumExamRooms: Scalars['Int']['output'];
  sumOtherContributions: Scalars['Int']['output'];
  sumOtherContributionsOvertimeCutted: Scalars['Int']['output'];
  sumReserve: Scalars['Int']['output'];
  todoPerInvigilator: Scalars['Int']['output'];
  todoPerInvigilatorOvertimeCutted: Scalars['Int']['output'];
};

export type Invigilator = {
  __typename?: 'Invigilator';
  requirements?: Maybe<InvigilatorRequirements>;
  teacher: Teacher;
  todos?: Maybe<InvigilatorTodos>;
};

/**
 * InvigilatorConstraints are the per-invigilator constraints kept in the DB and
 * edited via the GUI (separate from the ZPA-sourced invigilator_requirements,
 * which is overwritten on every ZPA pull). They are merged on top of the ZPA
 * requirements: isNotInvigilator removes the person from invigilation duty,
 * excludedDates add whole blocked days, and timeWindows block parts of a day.
 */
export type InvigilatorConstraints = {
  __typename?: 'InvigilatorConstraints';
  excludedDates: Array<Scalars['Time']['output']>;
  isNotInvigilator: Scalars['Boolean']['output'];
  teacherID: Scalars['Int']['output'];
  timeWindows: Array<InvigilationTimeWindow>;
};

export type InvigilatorConstraintsInput = {
  excludedDates: Array<Scalars['Time']['input']>;
  isNotInvigilator: Scalars['Boolean']['input'];
  teacherID: Scalars['Int']['input'];
  timeWindows: Array<InvigilationTimeWindowInput>;
};

/** InvigilatorOutlier: a person whose assigned minutes are furthest from target. */
export type InvigilatorOutlier = {
  __typename?: 'InvigilatorOutlier';
  doing: Scalars['Int']['output'];
  invigilatorID: Scalars['Int']['output'];
  /** The invigilator's full name, for display. */
  name?: Maybe<Scalars['String']['output']>;
  open: Scalars['Int']['output'];
  percent: Scalars['Float']['output'];
  target: Scalars['Int']['output'];
};

export type InvigilatorRequirements = {
  __typename?: 'InvigilatorRequirements';
  allContributions: Scalars['Int']['output'];
  examDays: Array<Scalars['Int']['output']>;
  examTimes: Array<ExamTime>;
  excludedDates: Array<Scalars['Time']['output']>;
  excludedDays: Array<Scalars['Int']['output']>;
  factor: Scalars['Float']['output'];
  freeSemester: Scalars['Float']['output'];
  /**
   * fromZpa is false if the invigilator has not yet entered their requirements in
   * the ZPA. In that case default requirements (full time, no contributions) are
   * used and the invigilator still has to provide their real requirements.
   */
  fromZpa: Scalars['Boolean']['output'];
  liveCodingContribution: Scalars['Int']['output'];
  masterContribution: Scalars['Int']['output'];
  oralExamsContribution: Scalars['Int']['output'];
  overtimeLastSemester: Scalars['Float']['output'];
  overtimeThisSemester: Scalars['Float']['output'];
  partTime: Scalars['Float']['output'];
  timeWindows: Array<InvigilationTimeWindow>;
};

export type InvigilatorTodos = {
  __typename?: 'InvigilatorTodos';
  doingMinutes: Scalars['Int']['output'];
  enough: Scalars['Boolean']['output'];
  invigilationDays?: Maybe<Array<Scalars['Int']['output']>>;
  invigilations?: Maybe<Array<Invigilation>>;
  totalMinutes: Scalars['Int']['output'];
};

export type InvigilatorsForDay = {
  __typename?: 'InvigilatorsForDay';
  can: Array<Invigilator>;
  want: Array<Invigilator>;
};

/** A single comment on a Jira issue. */
export type JiraComment = {
  __typename?: 'JiraComment';
  author?: Maybe<JiraUser>;
  body: Scalars['String']['output'];
  created?: Maybe<Scalars['Time']['output']>;
};

/** A Jira issue (the subset plexams reads/writes). */
export type JiraIssue = {
  __typename?: 'JiraIssue';
  /** The issue's comments, oldest first. Only populated by jiraIssue(key); empty in list views. */
  comments: Array<JiraComment>;
  /** Creation time, when known. */
  created?: Maybe<Scalars['Time']['output']>;
  description?: Maybe<Scalars['String']['output']>;
  issueType?: Maybe<Scalars['String']['output']>;
  key: Scalars['String']['output'];
  /** The reporter/author. Populated in list and detail views. */
  reporter?: Maybe<JiraUser>;
  status?: Maybe<Scalars['String']['output']>;
  summary: Scalars['String']['output'];
  /** Browse URL, e.g. https://jira.cc.hm.edu/browse/PLEX-42. */
  url: Scalars['String']['output'];
};

/** Open issues of one issue type — the grouping returned by jiraOpenIssuesByType. */
export type JiraIssueGroup = {
  __typename?: 'JiraIssueGroup';
  issueType: Scalars['String']['output'];
  issues: Array<JiraIssue>;
};

/** Open issues of one JSM customer request type — returned by jiraOpenIssuesByRequestType (FK07PP is a service desk project). */
export type JiraRequestTypeGroup = {
  __typename?: 'JiraRequestTypeGroup';
  issues: Array<JiraIssue>;
  /** Customer request type name, or "(kein Anfragetyp)" for issues raised without one. */
  requestType: Scalars['String']['output'];
};

/** A workflow transition currently available on an issue; ids are workflow- and status-specific. */
export type JiraTransition = {
  __typename?: 'JiraTransition';
  id: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

/** Authenticated Jira user — returned by jiraConnection to verify the configured PAT. */
export type JiraUser = {
  __typename?: 'JiraUser';
  displayName: Scalars['String']['output'];
  emailAddress: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type JointExam = {
  __typename?: 'JointExam';
  /**
   * Ancode of the created/linked exam: our ZPA ancode for FK07-planned exams, the
   * auto-assigned ancode for exams planned by other faculties. null if not yet
   * created/linked.
   */
  ancode?: Maybe<Scalars['Int']['output']>;
  duration: Scalars['Int']['output'];
  examType: Scalars['String']['output'];
  isRepeaterExam: Scalars['Boolean']['output'];
  /**
   * Link status to our data: "external" (auto-created external exam, linked), "zpa"
   * (linked to a ZPA exam), or "unresolved" (FK07 exam with no clear ZPA match — needs
   * manual linking).
   */
  linkStatus: Scalars['String']['output'];
  mainExamer: Scalars['String']['output'];
  mainExamerID?: Maybe<Scalars['Int']['output']>;
  module: Scalars['String']['output'];
  /** The plan entry, if planned: dayNumber/slotNumber = my time, externalTime = the other faculty's time. */
  planEntry?: Maybe<PlanEntry>;
  /** the responsible faculty (Prüfungsplanung), e.g. FK07 / FK03 / FK08 / FK12. */
  plannedBy: Scalars['String']['output'];
  primussAncode: Scalars['Int']['output'];
  program: Scalars['String']['output'];
};

/** The reserved grid slots (matching the allowed times) for one joint study program. */
export type JointProgramSlots = {
  __typename?: 'JointProgramSlots';
  program: Scalars['String']['output'];
  slots: Array<Slot>;
};

/** Absolute start times reserved for one joint study program's exams. */
export type JointProgramTimes = {
  __typename?: 'JointProgramTimes';
  allowedTimes: Array<Scalars['Time']['output']>;
  /** Study program shortname (Kürzel), e.g. "DE". */
  program: Scalars['String']['output'];
};

export type JointProgramTimesInput = {
  allowedTimes: Array<Scalars['Time']['input']>;
  program: Scalars['String']['input'];
};

/** Laufzeit-Status der Schreibsperren. */
export type LiveStatus = {
  __typename?: 'LiveStatus';
  /** Ob das aktive Semester schreibgeschützt ist (read-only). */
  readOnly: Scalars['Boolean']['output'];
  /** Ob Schreiboperationen aktuell erlaubt sind (keine Validierung/kein exklusiver Transfer läuft). */
  writesAllowed: Scalars['Boolean']['output'];
};

/**
 * LogLevel classifies a streamed LogLine. PROGRESS lines are throttled optimizer
 * snapshots and should be rendered in-place (like a spinner) instead of appended.
 * DONE marks the final line of a stream.
 */
export enum LogLevel {
  Done = 'DONE',
  Error = 'ERROR',
  Info = 'INFO',
  Progress = 'PROGRESS',
  Result = 'RESULT',
  Warn = 'WARN'
}

/**
 * LogLine is one streamed line of output. text carries the rendered line including
 * ANSI color codes, so a terminal-like frontend can display it verbatim. progress
 * is only set when level is PROGRESS; report is only set on the final RESULT line
 * of an invigilation generation and carries the structured outcome.
 */
export type LogLine = {
  __typename?: 'LogLine';
  /**
   * Set on an ERROR line whose cause is known: a stable code (BUSY, PUBLISHED_LOCKED,
   * ALREADY_SENT, ...) a client can react to without parsing text. Also set on a few
   * WARN lines that point to a follow-up page: ZPA_REG_REJECTIONS (the ZPA refused
   * registrations; details under the rejected registrations).
   */
  code?: Maybe<Scalars['String']['output']>;
  examReport?: Maybe<ExamScheduleReport>;
  level: LogLevel;
  progress?: Maybe<OptimizerProgress>;
  report?: Maybe<InvigilationReport>;
  roomReport?: Maybe<RoomPlanReport>;
  text: Scalars['String']['output'];
  validation?: Maybe<ValidationReport>;
};

/** A login whose SSO address differs from the address ZPA has for the person. */
export type LoginAlias = {
  __typename?: 'LoginAlias';
  createdAt: Scalars['Time']['output'];
  createdBy: Scalars['String']['output'];
  email: Scalars['String']['output'];
  note: Scalars['String']['output'];
  teacherID: Scalars['Int']['output'];
  /** Name from the newest teacher mirror; empty if the person is in none. */
  teacherName: Scalars['String']['output'];
};

/** MinutesReport: distribution of assigned vs. target minutes around the tolerance band. */
export type MinutesReport = {
  __typename?: 'MinutesReport';
  over: Scalars['Int']['output'];
  toleranceMin: Scalars['Int']['output'];
  under: Scalars['Int']['output'];
  withinTolerance: Scalars['Int']['output'];
};

export type Mutation = {
  __typename?: 'Mutation';
  /** Accept a deviation as fitting (note required). Applies until the aids or the marking change. */
  acceptExamMeansCheck: ExamMeansCheck;
  addConstraints: Constraints;
  /** Add a plain-text comment to an issue. Returns true on success. */
  addJiraComment: Scalars['Boolean']['output'];
  addNTA: Nta;
  /**
   * Accept that an NTA gives up the room-alone right for one exam (key:
   * mtknr/ancode), with a reason. Downgrades the rooms validation to a warning and
   * is added to the NTA email.
   */
  addNtaRoomAloneWaiver: NtaRoomAloneWaiver;
  addPreplanExam: PreplanExam;
  /**
   * Add a Primuss ancode mapping to a ZPA exam.
   * Returns the (live computed) connected exam.
   */
  addPrimussAncode: ConnectedExam;
  /** Create a new room (key: name). Errors if a room with that name already exists. */
  addRoom: Room;
  /** Manually add a single room request (key: room + starttime). Errors if one already exists. Starts active and not approved. */
  addRoomRequest: RoomRequest;
  /**
   * addStudentReg manually adds a single student registration (mtknr) to a Primuss exam
   * (program + ancode), e.g. to correct a missing registration. Returns true on success.
   * Blocked while a validation or transfer/email is running.
   */
  addStudentReg: Scalars['Boolean']['output'];
  addTodoComment: TodoComment;
  addTodoLink: Todo;
  addZpaExamToPlan: Scalars['Boolean']['output'];
  /**
   * Give an orphaned generated exam (ancode) its row of the joint import
   * (program + primussAncode) back. Ancode, date, constraints and manual Primuss
   * mappings of the orphan stay; module and examiners are taken from the import. An
   * exam generated for that row in the meantime is deleted; its manual Primuss
   * mappings move over. Refused if that duplicate already has a date or constraints.
   */
  adoptJointExam: ConnectedExam;
  /**
   * Apply the selected rows of the uploaded NTA lists to the NTA master data: ADD
   * creates an NTA, UPDATE replaces the editable fields of an existing one (as
   * updateNTA). All or nothing.
   */
  applyNTAList: NtaListApplyResult;
  /**
   * Apply roomRequestTimeChanges: enlarge the time ranges of the existing requests
   * (approved ones lose their approval). Returns the number changed.
   */
  applyRoomRequestTimeChanges: Scalars['Int']['output'];
  /**
   * Generate room requests from the current plan and REPLACE all existing ones
   * (one-shot, no merge). Generated requests start active and not approved. Errors
   * if requests already exist unless force is true (force discards them, including
   * approved flags). Returns the number written.
   */
  applyRoomRequestsPreview: Scalars['Int']['output'];
  /** Block a room at an exam time so it is not used for planning there (e.g. otherwise occupied). reason is an optional note. */
  blockRoomAt: BlockedRoom;
  /** Block a room at several times at once (e.g. a whole day or a time range). Returns the stored blocks. */
  blockRoomAtTimes: Array<BlockedRoom>;
  /**
   * Copy the open and the recurring todos of fromSemester into the active semester.
   * Links to exams and days and the due date are dropped (they belong to that
   * semester); originals that are still open are closed with a comment. Idempotent.
   * Returns the number of todos copied.
   */
  carryOverTodos: Scalars['Int']['output'];
  clearEmailAttachments: Scalars['Int']['output'];
  closeInquiry: Inquiry;
  /**
   * Link the pre-exam to a real ZPA exam (its ancode). The ancode must exist and
   * must not already be linked by another pre-exam.
   */
  connectPreplanExamToAncode: PreplanExam;
  /**
   * Create a Jira issue. project/issueType fall back to the jira.project config /
   * "Task" when omitted. Returns the created issue.
   */
  createJiraIssue: JiraIssue;
  /**
   * Create a new semester with the given config. The semester must match
   * YYYY-SS / YYYY-WS and must not already have a config. Use setSemester to switch
   * the running server to it afterwards.
   */
  createSemester: SaveSemesterConfigResult;
  createTodo: Todo;
  /** Delete an additional exam by ancode. Returns false if there was none. */
  deleteAdditionalExam: Scalars['Boolean']['output'];
  /** Remove the constraints record of one invigilator (key: teacherID). Returns false if there was none. */
  deleteInvigilatorConstraints: Scalars['Boolean']['output'];
  /**
   * Delete the imported exams of one joint program, or of all joint programs when
   * program is omitted: the imported rows, their links (manual ones too) and the
   * external exams generated from them, incl. their times. FK07 (ZPA) exams are not
   * touched. For undoing a wrong CSV import (e.g. a file of a past semester).
   */
  deleteJointExams: DeleteJointResult;
  deletePreplanExam: Scalars['Boolean']['output'];
  /** Delete a special-interest group by name. Returns false if there was none. */
  deleteSpecialInterest: Scalars['Boolean']['output'];
  /** Delete a study program by its shortname. Returns false if there was none. */
  deleteStudyProgram: Scalars['Boolean']['output'];
  /** Only the creator or an ADMIN may delete a todo. */
  deleteTodo: Scalars['Boolean']['output'];
  /** Remove the ZPA link from a pre-exam. */
  disconnectPreplanExam: PreplanExam;
  /**
   * Switch off the Primuss mapping of a program for an exam, also one that comes from
   * ZPA (e.g. ZPA links the Primuss exam to the wrong exam). Undone by
   * removePrimussAncode. Returns the (live computed) connected exam.
   */
  disconnectPrimussAncode: ConnectedExam;
  exahm: Scalars['Boolean']['output'];
  /**
   * fixExamRoomsPhase freezes the phase-A EXaHM/SEB placement (sets PhaseFixed, distinct
   * from the manual Locked). Returns the number of exams fixed. Phase B then treats them
   * as immovable obstacles.
   */
  fixExamRoomsPhase: Scalars['Int']['output'];
  /**
   * Place an exam at an absolute start time and lock it there in one step. Unlike
   * setExamTime it needs no assembled exam, only an exam that is to be planned -- so a
   * fixed time can be set while the exams are still being selected. A pre-planned exam
   * linked to the ancode follows (fixed, same time), as it does for setExamLocked.
   */
  fixExamTime: PlanEntry;
  /**
   * Regenerate the cached assembled exams from the current data and clear the stale
   * flag. Fast (~100ms); returns the new state plus the list of changes vs the
   * previously cached assembled exams.
   */
  generateAssembledExams: GenerateAssembledExamsResult;
  /**
   * Regenerate both the cached assembled exams and the per-student planned
   * registrations in one step. They share the same inputs (connected exams + Primuss
   * data) and are independent of each other, so they are always (re)generated together.
   * Clears both stale flags and reports both results.
   */
  generatePreparation: GeneratePreparationResult;
  /**
   * Generate a slot assignment for the pre-exams, distributing them only over the
   * MUC.DAI slots that already have Anny rooms booked (up to ~90% of each slot's
   * booked seats). Exams of the same study program never share a slot and are spread
   * across days; the most important exams (EXaHM, then large SEB) are placed first.
   * Uses a DSATUR constructive pass with a simulated-annealing repair for the hard
   * residue. Fixed pre-exams keep their slot; all non-fixed exams are re-planned
   * (with keepAssigned, currently-slotted non-fixed exams are kept too). The new
   * assignment is persisted; the result is its validation.
   */
  generatePreplanAssignment: PreplanValidation;
  /**
   * Regenerate the per-student planned registrations from the current data and clear
   * the stale flag. Returns the new state plus the number of students.
   */
  generateStudentRegs: GenerateStudentRegsResult;
  /**
   * Import MUC.DAI exams from a CSV (the file you get from MUC.DAI; columns Nr,
   * Modulname, Prüfungsform, Bewertung, Dauer, Erstpruefender, Zweitpruefender,
   * IstWiederholung, Studiengruppe, Prüfungsplanung). Replaces the joint_<program>
   * data and generates the non-ZPA exams for everything not planned by FK07 (FK07
   * exams already exist as ZPA exams and are only linked). The GUI sends the file
   * content as text.
   */
  importJointExams: ImportJointResult;
  lab: Scalars['Boolean']['output'];
  /** Mark the overview as read up to the given change. */
  markInquiryActivitySeen: Scalars['Boolean']['output'];
  /** Mark an exam as planned by another faculty; inFK is that faculty (e.g. "FK10"). */
  notPlannedByMe: Scalars['Boolean']['output'];
  online: Scalars['Boolean']['output'];
  openInquiry: Inquiry;
  /** Pre-plan (fix) an invigilator for a room (roomName) or the reserve (roomName == null) at an exam time. */
  prePlanInvigilation: Scalars['Boolean']['output'];
  /**
   * prePlanInvigilationAt promotes the invigilation currently planned for a room
   * (roomName) or the reserve (roomName == null) at an exam time to a pre-planned,
   * fixed assignment, so it survives a re-run of the automatic planning.
   */
  prePlanInvigilationAt: Scalars['Boolean']['output'];
  prePlanRoom: Scalars['Boolean']['output'];
  /**
   * Write the current revision of an EXaHM/SEB submission into the pre-planning again (the
   * examiner's statement wins over later edits; a deleted pre-exam is created again) and mark
   * it as reviewed.
   */
  reapplyInquirySubmission: Scalars['Boolean']['output'];
  /**
   * Record the plan as it stands in the ZPA right now as a comparison base -- for an upload
   * made before uploads were recorded. Reads the times live from the ZPA.
   */
  recordZPAPlanFromZPA: ZpaPlanUpload;
  /** Remove the duration override for an ancode. Returns false if there was none. */
  removeExamDuration: Scalars['Boolean']['output'];
  /** Withdraw an acceptance. */
  removeExamMeansCheckAcceptance: ExamMeansCheck;
  removeExamsCanShareSlot: Scalars['Boolean']['output'];
  /** Remove the (manual) link of a MUC.DAI exam and fall back to automatic detection. */
  removeJointLink: JointExam;
  removeLoginAlias: Scalars['Boolean']['output'];
  /** Remove the current user's stored Jira PAT. */
  removeMyJiraToken: MyAccount;
  /** Remove the uploaded NTA list of a faculty (the NTA master data stays as it is). */
  removeNTAList: Scalars['Boolean']['output'];
  /** Remove an NTA room-alone waiver (key: mtknr/ancode). */
  removeNtaRoomAloneWaiver: Scalars['Boolean']['output'];
  /** Remove a permanent non-invigilator (key: teacherID). Returns false if there was none. */
  removePermanentNonInvigilator: Scalars['Boolean']['output'];
  removePortalLoginBlock: Scalars['Boolean']['output'];
  /** Remove a pre-planned invigilation (key: starttime/roomName; roomName null = the reserve). */
  removePrePlannedInvigilation: Scalars['Boolean']['output'];
  /** Remove a pre-planned room from an exam (key: ancode/roomName/mtknr). mtknr null = the room for normal students. */
  removePrePlannedRoom: Scalars['Boolean']['output'];
  /**
   * Remove a (manually added) Primuss ancode mapping of a program from a ZPA exam.
   * A ZPA mapping it overrode or switched off applies again.
   * Returns the (live computed) connected exam.
   */
  removePrimussAncode: ConnectedExam;
  /** Remove the explicit decision (back to automatic handling). */
  removeStudentConflictDecision: Scalars['Boolean']['output'];
  /**
   * removeStudentReg manually removes a single student registration (mtknr) from a Primuss
   * exam (program + ancode). Returns the number of registrations removed (0 or 1). Blocked
   * while a validation or transfer/email is running.
   */
  removeStudentReg: Scalars['Int']['output'];
  removeTodoLink: Todo;
  /** Remove a user from the allow-list, so they can no longer log in. Requires role ADMIN. */
  removeUser: Scalars['Boolean']['output'];
  /**
   * Delete the cached assembled exams and their state, undoing a generation; they can be
   * rebuilt with generateAssembledExams. Returns how many assembled exams were removed.
   * Blocked while a validation or transfer/email is running.
   */
  resetAssembledExams: Scalars['Int']['output'];
  /** Reset the session dry-run recipient override back to the configured default. */
  resetDryRunTestMail: DryRunTestMailStatus;
  /** Remove a template's override, reverting to the built-in default. False if there was none. */
  resetEmailTemplate: Scalars['Boolean']['output'];
  /**
   * resetExamSchedule removes the generated exam schedule (phase B): all placements that
   * are not manually locked, not external / not-planned-by-me and not frozen by the
   * EXaHM/SEB room phase (phaseFixed). Returns the number of entries removed. A full reset
   * (incl. phase A) = unfixExamRoomsPhase then resetExamSchedule. Blocked while published.
   */
  resetExamSchedule: Scalars['Int']['output'];
  /**
   * Reset the assigned invigilations (invigilations_other) so only the
   * pre-planning remains; self-invigilations are refreshed on the next generation.
   * Blocked while the invigilation plan is published.
   */
  resetInvigilations: Scalars['Boolean']['output'];
  /**
   * Reset the Vorplanung: clear the planned time of every NON-fixed pre-exam
   * (fixed ones and the pre-exams themselves are kept). Returns how many were reset.
   */
  resetPreplanTimes: Scalars['Int']['output'];
  /**
   * resetPrimussData deletes all imported Primuss Sammellisten collections (the
   * per-program studentregs/exams/count/conflicts written by the ZIP import), undoing an
   * import. The manually maintained ancode overlay is kept. Returns the programs whose
   * data was removed. Blocked while a validation or transfer/email is running.
   */
  resetPrimussData: Array<Scalars['String']['output']>;
  /**
   * Reset the assigned room plan (planned_rooms) so only the pre-planning remains;
   * re-assignment re-applies it. Blocked while the room plan is published.
   */
  resetRoomsForExams: Scalars['Boolean']['output'];
  /** Drop this semester's planner override, so the server default applies again. */
  resetSemesterPlaner: Planer;
  /**
   * Mark a submission revision as looked at (APPLIED, APPLIED_MODIFIED, DONE) or reject
   * it (REJECTED, note required). Fails when a newer revision arrived in the meantime.
   */
  reviewInquirySubmission: Scalars['Boolean']['output'];
  revokePortalAccessToken: Scalars['Boolean']['output'];
  rmZpaExamFromPlan: Scalars['Boolean']['output'];
  seb: Scalars['Boolean']['output'];
  /**
   * Seed study programs from the configured lists (fk07programs, joint faculties,
   * miscprograms) without overwriting existing ones. Returns the number created.
   */
  seedStudyProgramsFromConfig: Scalars['Int']['output'];
  /**
   * Set the personalization names that mark 'our' Anny bookings (mine=true). Does
   * not filter; all bookings are still fetched and shown.
   */
  setAnnyPersonalizationNames: AnnyConfig;
  /** Override the dry-run recipient for this session only (Probeläufe page). Empty string resets to the default. */
  setDryRunTestMail: DryRunTestMailStatus;
  /**
   * Store a Markdown override for an email template. The Markdown is validated (must parse
   * with the template functions) before it is saved. Returns the updated template.
   */
  setEmailTemplate: EmailTemplate;
  /** Set the duration override (minutes) for an ancode. Applied only when the ZPA duration is 0. */
  setExamDuration: ExamDurationOverride;
  /**
   * Lock or unlock the time of a planned exam. "Terminplan generieren" keeps a locked
   * exam where it is; a manual move keeps the lock. Fails with NOT_FOUND when the exam
   * has no time yet.
   */
  setExamLocked: PlanEntry;
  /**
   * Set our marking from the overview: EXAHM, SEB or NONE (paper) in the exam's constraints;
   * the other flag is cleared. DIGITAL and COMPUTER are refused. A linked pre-planned exam
   * keeps its kind (see preplanDiffers).
   */
  setExamMeansMarking: ExamMeansCheck;
  /**
   * Place an exam at an absolute start time (the source of truth). Any time is accepted;
   * the GUI should warn — but still allow — when the time is not one of the semester's
   * standard start times (semesterConfig.starttimes).
   */
  setExamTime: Scalars['Boolean']['output'];
  /** Declare / undeclare that two exams may share a slot. */
  setExamsCanShareSlot: Scalars['Boolean']['output'];
  /**
   * Set the external date/time of an exam (e.g. a MUC.DAI exam planned by another
   * faculty). The matching slot is computed and stored as the plan entry's
   * externalTime. date: dd.mm.yyyy, time: HH:MM.
   */
  setExternalExamTime: Scalars['Boolean']['output'];
  /** Store the generation config (global). Returns the saved config. */
  setGenerationConfig: GenerationConfig;
  /** Create or update an inquiry of the active semester (deadline, introduction). */
  setInquiry: Inquiry;
  /** Create or replace the whole constraints record of one invigilator (key: teacherID). */
  setInvigilatorConstraints: InvigilatorConstraints;
  /**
   * Manually link a MUC.DAI exam (program + primussAncode) to a ZPA exam (zpaAncode),
   * for the unresolved/wrong FK07 cases. Stored as a manual link that survives re-imports.
   */
  setJointZpaLink: JointExam;
  setLoginAlias: LoginAlias;
  /**
   * Store the current user's Jira Personal Access Token, AES-256-GCM encrypted in the
   * DB. Write-only: the token is never returned by any query. Requires secrets.key to
   * be configured on the server.
   */
  setMyJiraToken: MyAccount;
  /** How the caller hears about portal changes: OFF, IMMEDIATE or DAILY (default). */
  setMyNotificationMode: NotificationSetting;
  /** Set the current user's Kürzel override. An empty string resets to the ZPA default. */
  setMyShortname: MyAccount;
  /** Activate/deactivate an NTA (key: mtknr). A deactivated NTA is not applied to exams. */
  setNTAActive: Nta;
  /**
   * Add or update a permanent (cross-semester) non-invigilator (key: teacherID),
   * e.g. someone retired. name is the display name (pass the candidate's name; if
   * empty the backend tries to resolve it). validFrom/validUntil (semester labels
   * like "2026-SS", either omitted for an open bound) limit the semesters the
   * exemption applies to; leave both empty for a truly permanent exemption, or set
   * validUntil to retire it without deleting the record (so past semesters stay correct).
   */
  setPermanentNonInvigilator: PermanentNonInvigilator;
  /** Set or clear a planning condition by hand (e.g. mark/unmark a plan as published). Returns the new state. */
  setPlanningCondition: PlanningState;
  setPortalLoginBlock: PortalLoginBlock;
  /**
   * Mark (canShare=true) or unmark (false) another pre-exam as "may run at the same time /
   * right after" this one despite a shared study program (no common students). The link is
   * kept symmetric and cancels the program-based spreading for that pair.
   */
  setPreplanExamCanShareSlot: PreplanExam;
  /**
   * Set the constraints of a pre-exam (room restrictions, same-slot, …). Reuses the
   * normal ConstraintsInput, but its `sameSlot` references other PRE-EXAM ids (not
   * ancodes) — they are kept symmetric. On connectPreplanExamToAncode these
   * constraints are carried over to the ZPA exam (sameSlot translated to ancodes).
   */
  setPreplanExamConstraints: PreplanExam;
  /**
   * Pin/unpin the pre-exam's current slot. A fixed pre-exam keeps its slot when the
   * automatic assignment is (re-)generated; all non-fixed exams are re-planned.
   */
  setPreplanExamFixed: PreplanExam;
  /**
   * Mark (conflict=true) or unmark (false) another pre-exam as "must not run at the same
   * time" as this one (same students). The link is kept symmetric. Soft: the automatic
   * assignment then spreads the two apart (different days, else max slot distance).
   */
  setPreplanExamNotSameSlot: PreplanExam;
  /**
   * Assign the pre-exam to a start time, or clear it (pass starttime or null). The time
   * must be a real slot start of this semester.
   */
  setPreplanExamTime: PreplanExam;
  /**
   * Hold or release a joint study program. While held, "Terminplan generieren" (also
   * with "nur verbessern") and resetting the generated plan leave every exam of ours that
   * students of the program write where it is -- once its time is agreed with the other
   * faculties' planners. Releasing never touches an exam locked by hand. Refused for a
   * program that is not a joint one. Returns all programs.
   */
  setProgramPinned: Array<ProgramPin>;
  /** Activate/deactivate a room (key: name). A deactivated room is not used for planning. */
  setRoomActive: Room;
  /** Activate/deactivate a room request; inactive requests are not used for room planning. */
  setRoomRequestActive: RoomRequest;
  /** Set the approved flag of a room request (key: room + starttime). */
  setRoomRequestApproved: RoomRequest;
  /**
   * Switch the running server to another semester at runtime. `name` is a semester
   * id from allSemesterNames, e.g. "2026-SS". The target may have no config yet
   * (then it is null until created/imported). Refused while an operation is running.
   * The GUI must refetch all data afterwards.
   */
  setSemester: Semester;
  /**
   * Replace the raw per-semester config. The derived semesterConfig (days, slots,
   * go-slots) is recomputed and stored. Returns warnings for changes that may
   * invalidate an existing plan (the change is still applied).
   */
  setSemesterConfigInput: SaveSemesterConfigResult;
  /**
   * Set the planner of the CURRENT semester.
   *
   * name and email are one identity: pass both to give this semester its own planner, or
   * neither to inherit the one configured on the server. Passing only one is an error.
   *
   * The remaining fields are optional sender-identity overrides — pass null/empty to fall
   * back to the configured value and then to the derived default (testMail/cc = email with
   * +plexams, noreplyMail = noreply+plexams@hm.edu, noreplyName = "Prüfungsplanung FK07
   * (NOREPLY)").
   */
  setSemesterPlaner: Planer;
  /**
   * Protect or unprotect the current semester: when read-only, all data-changing
   * operations (mutations and imports/generation/uploads) are rejected, but the
   * semester can still be viewed and validated, and you can switch away.
   */
  setSemesterReadOnly: Semester;
  /**
   * Set an explicit decision for a student's conflict (ACCEPT drops the penalty;
   * VETO forces it to count despite an automatic repeat down-weighting).
   */
  setStudentConflictDecision: Scalars['Boolean']['output'];
  setTodoDone: Todo;
  /**
   * Create or update a user (upsert by email). Admin surface for opening access to a
   * wider circle with restricted rights (seed VIEWER users here). Requires role ADMIN.
   */
  setUser: User;
  /** Move an issue through a workflow transition (id from jiraTransitions). Returns true on success. */
  transitionJiraIssue: Scalars['Boolean']['output'];
  /** Remove a room block (key: room + starttime). */
  unblockRoomAt: Scalars['Boolean']['output'];
  /** Remove the room blocks at several times at once. Returns how many blocks were removed. */
  unblockRoomAtTimes: Scalars['Int']['output'];
  /**
   * Undo a manual change to an exam time: the exam goes back to its old time (or out of
   * the plan, if it had none) with its old lock. Refused when the change is already
   * undone or the exam has been moved since. The undo is recorded as a change of its
   * own, so undoing it again is a redo.
   */
  undoExamTimeChange: ExamTimeChange;
  /** unfixExamRoomsPhase clears the phase-A freeze on all exams (manual Locked stays). */
  unfixExamRoomsPhase: Scalars['Boolean']['output'];
  /** Update the editable fields of an existing NTA (key: mtknr). Errors if it does not exist. */
  updateNTA: Nta;
  updatePreplanExam: PreplanExam;
  /** Update an existing room (key: name). Errors if it does not exist; keeps the active state. */
  updateRoom: Room;
  /**
   * Change the time range of an existing room request, e.g. extend it for an NTA
   * (key: room + starttime). A larger window resets approved. Errors if it does not exist.
   */
  updateRoomRequestTime: RoomRequest;
  updateTodo: Todo;
  /** Only the author may edit a comment. */
  updateTodoComment: TodoComment;
  /** Create or update an additional exam (key: ancode). */
  upsertAdditionalExam: AdditionalExam;
  /** Create or update a special-interest group (key: name). */
  upsertSpecialInterest: SpecialInterest;
  /** Create or update a study program (key: shortname/Kürzel). */
  upsertStudyProgram: StudyProgram;
};


export type MutationAcceptExamMeansCheckArgs = {
  ancode: Scalars['Int']['input'];
  note: Scalars['String']['input'];
};


export type MutationAddConstraintsArgs = {
  ancode: Scalars['Int']['input'];
  constraints: ConstraintsInput;
};


export type MutationAddJiraCommentArgs = {
  body: Scalars['String']['input'];
  key: Scalars['String']['input'];
};


export type MutationAddNtaArgs = {
  input: NtaInput;
};


export type MutationAddNtaRoomAloneWaiverArgs = {
  ancode: Scalars['Int']['input'];
  mtknr: Scalars['String']['input'];
  reason: Scalars['String']['input'];
};


export type MutationAddPreplanExamArgs = {
  input: PreplanExamInput;
};


export type MutationAddPrimussAncodeArgs = {
  primussAncode: Scalars['Int']['input'];
  program: Scalars['String']['input'];
  zpaAncode: Scalars['Int']['input'];
};


export type MutationAddRoomArgs = {
  input: RoomInput;
};


export type MutationAddRoomRequestArgs = {
  from: Scalars['Time']['input'];
  room: Scalars['String']['input'];
  starttime: Scalars['Time']['input'];
  until: Scalars['Time']['input'];
};


export type MutationAddStudentRegArgs = {
  ancode: Scalars['Int']['input'];
  mtknr: Scalars['String']['input'];
  program: Scalars['String']['input'];
};


export type MutationAddTodoCommentArgs = {
  body: Scalars['String']['input'];
  todoId: Scalars['Int']['input'];
};


export type MutationAddTodoLinkArgs = {
  link: TodoLinkInput;
  todoId: Scalars['Int']['input'];
};


export type MutationAddZpaExamToPlanArgs = {
  ancode: Scalars['Int']['input'];
};


export type MutationAdoptJointExamArgs = {
  ancode: Scalars['Int']['input'];
  primussAncode: Scalars['Int']['input'];
  program: Scalars['String']['input'];
};


export type MutationApplyNtaListArgs = {
  items: Array<NtaListApplyItem>;
};


export type MutationApplyRoomRequestsPreviewArgs = {
  force: Scalars['Boolean']['input'];
};


export type MutationBlockRoomAtArgs = {
  reason?: InputMaybe<Scalars['String']['input']>;
  room: Scalars['String']['input'];
  starttime: Scalars['Time']['input'];
};


export type MutationBlockRoomAtTimesArgs = {
  reason?: InputMaybe<Scalars['String']['input']>;
  room: Scalars['String']['input'];
  starttimes: Array<Scalars['Time']['input']>;
};


export type MutationCarryOverTodosArgs = {
  fromSemester: Scalars['String']['input'];
};


export type MutationClearEmailAttachmentsArgs = {
  kind: Scalars['String']['input'];
};


export type MutationCloseInquiryArgs = {
  kind: InquiryKind;
};


export type MutationConnectPreplanExamToAncodeArgs = {
  ancode: Scalars['Int']['input'];
  id: Scalars['Int']['input'];
};


export type MutationCreateJiraIssueArgs = {
  description?: InputMaybe<Scalars['String']['input']>;
  issueType?: InputMaybe<Scalars['String']['input']>;
  project?: InputMaybe<Scalars['String']['input']>;
  summary: Scalars['String']['input'];
};


export type MutationCreateSemesterArgs = {
  input: SemesterConfigInputData;
  semester: Scalars['String']['input'];
};


export type MutationCreateTodoArgs = {
  input: TodoInput;
};


export type MutationDeleteAdditionalExamArgs = {
  ancode: Scalars['Int']['input'];
};


export type MutationDeleteInvigilatorConstraintsArgs = {
  teacherID: Scalars['Int']['input'];
};


export type MutationDeleteJointExamsArgs = {
  program?: InputMaybe<Scalars['String']['input']>;
};


export type MutationDeletePreplanExamArgs = {
  id: Scalars['Int']['input'];
};


export type MutationDeleteSpecialInterestArgs = {
  name: Scalars['String']['input'];
};


export type MutationDeleteStudyProgramArgs = {
  shortname: Scalars['String']['input'];
};


export type MutationDeleteTodoArgs = {
  id: Scalars['Int']['input'];
};


export type MutationDisconnectPreplanExamArgs = {
  id: Scalars['Int']['input'];
};


export type MutationDisconnectPrimussAncodeArgs = {
  program: Scalars['String']['input'];
  zpaAncode: Scalars['Int']['input'];
};


export type MutationExahmArgs = {
  ancode: Scalars['Int']['input'];
};


export type MutationFixExamTimeArgs = {
  ancode: Scalars['Int']['input'];
  starttime: Scalars['Time']['input'];
};


export type MutationGeneratePreplanAssignmentArgs = {
  keepAssigned?: InputMaybe<Scalars['Boolean']['input']>;
};


export type MutationImportJointExamsArgs = {
  csv: Scalars['String']['input'];
};


export type MutationLabArgs = {
  ancode: Scalars['Int']['input'];
};


export type MutationMarkInquiryActivitySeenArgs = {
  upTo: Scalars['Int']['input'];
};


export type MutationNotPlannedByMeArgs = {
  ancode: Scalars['Int']['input'];
  inFK?: InputMaybe<Scalars['String']['input']>;
};


export type MutationOnlineArgs = {
  ancode: Scalars['Int']['input'];
};


export type MutationOpenInquiryArgs = {
  kind: InquiryKind;
};


export type MutationPrePlanInvigilationArgs = {
  invigilatorID: Scalars['Int']['input'];
  roomName?: InputMaybe<Scalars['String']['input']>;
  starttime: Scalars['Time']['input'];
};


export type MutationPrePlanInvigilationAtArgs = {
  roomName?: InputMaybe<Scalars['String']['input']>;
  starttime: Scalars['Time']['input'];
};


export type MutationPrePlanRoomArgs = {
  ancode: Scalars['Int']['input'];
  mtknr?: InputMaybe<Scalars['String']['input']>;
  reserve: Scalars['Boolean']['input'];
  roomName: Scalars['String']['input'];
  seats?: InputMaybe<Scalars['Int']['input']>;
};


export type MutationReapplyInquirySubmissionArgs = {
  id: Scalars['Int']['input'];
};


export type MutationRemoveExamDurationArgs = {
  ancode: Scalars['Int']['input'];
};


export type MutationRemoveExamMeansCheckAcceptanceArgs = {
  ancode: Scalars['Int']['input'];
};


export type MutationRemoveExamsCanShareSlotArgs = {
  ancode1: Scalars['Int']['input'];
  ancode2: Scalars['Int']['input'];
};


export type MutationRemoveJointLinkArgs = {
  primussAncode: Scalars['Int']['input'];
  program: Scalars['String']['input'];
};


export type MutationRemoveLoginAliasArgs = {
  email: Scalars['String']['input'];
  teacherID: Scalars['Int']['input'];
};


export type MutationRemoveNtaListArgs = {
  fk: Scalars['String']['input'];
};


export type MutationRemoveNtaRoomAloneWaiverArgs = {
  ancode: Scalars['Int']['input'];
  mtknr: Scalars['String']['input'];
};


export type MutationRemovePermanentNonInvigilatorArgs = {
  teacherID: Scalars['Int']['input'];
};


export type MutationRemovePortalLoginBlockArgs = {
  email: Scalars['String']['input'];
};


export type MutationRemovePrePlannedInvigilationArgs = {
  roomName?: InputMaybe<Scalars['String']['input']>;
  starttime: Scalars['Time']['input'];
};


export type MutationRemovePrePlannedRoomArgs = {
  ancode: Scalars['Int']['input'];
  mtknr?: InputMaybe<Scalars['String']['input']>;
  roomName: Scalars['String']['input'];
};


export type MutationRemovePrimussAncodeArgs = {
  program: Scalars['String']['input'];
  zpaAncode: Scalars['Int']['input'];
};


export type MutationRemoveStudentConflictDecisionArgs = {
  ancode1: Scalars['Int']['input'];
  ancode2: Scalars['Int']['input'];
  mtknr: Scalars['String']['input'];
};


export type MutationRemoveStudentRegArgs = {
  ancode: Scalars['Int']['input'];
  mtknr: Scalars['String']['input'];
  program: Scalars['String']['input'];
};


export type MutationRemoveTodoLinkArgs = {
  link: TodoLinkInput;
  todoId: Scalars['Int']['input'];
};


export type MutationRemoveUserArgs = {
  email: Scalars['String']['input'];
};


export type MutationResetEmailTemplateArgs = {
  name: Scalars['String']['input'];
};


export type MutationReviewInquirySubmissionArgs = {
  id: Scalars['Int']['input'];
  note?: InputMaybe<Scalars['String']['input']>;
  revision: Scalars['Int']['input'];
  state: InquiryReviewState;
};


export type MutationRevokePortalAccessTokenArgs = {
  id: Scalars['String']['input'];
};


export type MutationRmZpaExamFromPlanArgs = {
  ancode: Scalars['Int']['input'];
};


export type MutationSebArgs = {
  ancode: Scalars['Int']['input'];
};


export type MutationSetAnnyPersonalizationNamesArgs = {
  names: Array<Scalars['String']['input']>;
};


export type MutationSetDryRunTestMailArgs = {
  email: Scalars['String']['input'];
};


export type MutationSetEmailTemplateArgs = {
  markdown: Scalars['String']['input'];
  name: Scalars['String']['input'];
};


export type MutationSetExamDurationArgs = {
  ancode: Scalars['Int']['input'];
  duration: Scalars['Int']['input'];
};


export type MutationSetExamLockedArgs = {
  ancode: Scalars['Int']['input'];
  locked: Scalars['Boolean']['input'];
};


export type MutationSetExamMeansMarkingArgs = {
  ancode: Scalars['Int']['input'];
  kind: ExamMeansKind;
};


export type MutationSetExamTimeArgs = {
  ancode: Scalars['Int']['input'];
  starttime: Scalars['Time']['input'];
};


export type MutationSetExamsCanShareSlotArgs = {
  ancode1: Scalars['Int']['input'];
  ancode2: Scalars['Int']['input'];
};


export type MutationSetExternalExamTimeArgs = {
  ancode: Scalars['Int']['input'];
  date: Scalars['String']['input'];
  time: Scalars['String']['input'];
};


export type MutationSetGenerationConfigArgs = {
  input: GenerationConfigInput;
};


export type MutationSetInquiryArgs = {
  input: InquiryInput;
  kind: InquiryKind;
};


export type MutationSetInvigilatorConstraintsArgs = {
  input: InvigilatorConstraintsInput;
};


export type MutationSetJointZpaLinkArgs = {
  primussAncode: Scalars['Int']['input'];
  program: Scalars['String']['input'];
  zpaAncode: Scalars['Int']['input'];
};


export type MutationSetLoginAliasArgs = {
  email: Scalars['String']['input'];
  note?: InputMaybe<Scalars['String']['input']>;
  teacherID: Scalars['Int']['input'];
};


export type MutationSetMyJiraTokenArgs = {
  token: Scalars['String']['input'];
};


export type MutationSetMyNotificationModeArgs = {
  mode: NotificationMode;
};


export type MutationSetMyShortnameArgs = {
  shortname: Scalars['String']['input'];
};


export type MutationSetNtaActiveArgs = {
  active: Scalars['Boolean']['input'];
  mtknr: Scalars['String']['input'];
};


export type MutationSetPermanentNonInvigilatorArgs = {
  name: Scalars['String']['input'];
  reason: Scalars['String']['input'];
  teacherID: Scalars['Int']['input'];
  validFrom?: InputMaybe<Scalars['String']['input']>;
  validUntil?: InputMaybe<Scalars['String']['input']>;
};


export type MutationSetPlanningConditionArgs = {
  done: Scalars['Boolean']['input'];
  key: Scalars['String']['input'];
};


export type MutationSetPortalLoginBlockArgs = {
  email: Scalars['String']['input'];
  reason?: InputMaybe<Scalars['String']['input']>;
};


export type MutationSetPreplanExamCanShareSlotArgs = {
  canShare: Scalars['Boolean']['input'];
  id: Scalars['Int']['input'];
  otherID: Scalars['Int']['input'];
};


export type MutationSetPreplanExamConstraintsArgs = {
  constraints: ConstraintsInput;
  id: Scalars['Int']['input'];
};


export type MutationSetPreplanExamFixedArgs = {
  fixed: Scalars['Boolean']['input'];
  id: Scalars['Int']['input'];
};


export type MutationSetPreplanExamNotSameSlotArgs = {
  conflict: Scalars['Boolean']['input'];
  id: Scalars['Int']['input'];
  otherID: Scalars['Int']['input'];
};


export type MutationSetPreplanExamTimeArgs = {
  id: Scalars['Int']['input'];
  starttime?: InputMaybe<Scalars['Time']['input']>;
};


export type MutationSetProgramPinnedArgs = {
  pinned: Scalars['Boolean']['input'];
  program: Scalars['String']['input'];
};


export type MutationSetRoomActiveArgs = {
  active: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
};


export type MutationSetRoomRequestActiveArgs = {
  active: Scalars['Boolean']['input'];
  room: Scalars['String']['input'];
  starttime: Scalars['Time']['input'];
};


export type MutationSetRoomRequestApprovedArgs = {
  approved: Scalars['Boolean']['input'];
  room: Scalars['String']['input'];
  starttime: Scalars['Time']['input'];
};


export type MutationSetSemesterArgs = {
  name: Scalars['String']['input'];
};


export type MutationSetSemesterConfigInputArgs = {
  input: SemesterConfigInputData;
};


export type MutationSetSemesterPlanerArgs = {
  cc?: InputMaybe<Scalars['String']['input']>;
  email?: InputMaybe<Scalars['String']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  noreplyMail?: InputMaybe<Scalars['String']['input']>;
  noreplyName?: InputMaybe<Scalars['String']['input']>;
  testMail?: InputMaybe<Scalars['String']['input']>;
};


export type MutationSetSemesterReadOnlyArgs = {
  readOnly: Scalars['Boolean']['input'];
};


export type MutationSetStudentConflictDecisionArgs = {
  ancode1: Scalars['Int']['input'];
  ancode2: Scalars['Int']['input'];
  decision: ConflictDecision;
  mtknr: Scalars['String']['input'];
};


export type MutationSetTodoDoneArgs = {
  done: Scalars['Boolean']['input'];
  id: Scalars['Int']['input'];
};


export type MutationSetUserArgs = {
  email: Scalars['String']['input'];
  name: Scalars['String']['input'];
  role: Role;
};


export type MutationTransitionJiraIssueArgs = {
  key: Scalars['String']['input'];
  transitionId: Scalars['String']['input'];
};


export type MutationUnblockRoomAtArgs = {
  room: Scalars['String']['input'];
  starttime: Scalars['Time']['input'];
};


export type MutationUnblockRoomAtTimesArgs = {
  room: Scalars['String']['input'];
  starttimes: Array<Scalars['Time']['input']>;
};


export type MutationUndoExamTimeChangeArgs = {
  id: Scalars['Int']['input'];
};


export type MutationUpdateNtaArgs = {
  input: NtaInput;
};


export type MutationUpdatePreplanExamArgs = {
  id: Scalars['Int']['input'];
  input: PreplanExamInput;
};


export type MutationUpdateRoomArgs = {
  input: RoomInput;
};


export type MutationUpdateRoomRequestTimeArgs = {
  from: Scalars['Time']['input'];
  room: Scalars['String']['input'];
  starttime: Scalars['Time']['input'];
  until: Scalars['Time']['input'];
};


export type MutationUpdateTodoArgs = {
  id: Scalars['Int']['input'];
  input: TodoInput;
};


export type MutationUpdateTodoCommentArgs = {
  body: Scalars['String']['input'];
  id: Scalars['Int']['input'];
};


export type MutationUpsertAdditionalExamArgs = {
  input: AdditionalExamInput;
};


export type MutationUpsertSpecialInterestArgs = {
  input: SpecialInterestInput;
};


export type MutationUpsertStudyProgramArgs = {
  input: StudyProgramInput;
};

export type MutationLogArg = {
  __typename?: 'MutationLogArg';
  key: Scalars['String']['output'];
  value: Scalars['String']['output'];
};

export type MutationLogEntry = {
  __typename?: 'MutationLogEntry';
  /** Ancodes referenced by the arguments (ancode / zpaAncode / primussAncode / …). */
  ancodes: Array<Scalars['Int']['output']>;
  /** The call arguments, flattened to key/value pairs (nested input objects included). */
  args: Array<MutationLogArg>;
  durationMs: Scalars['Int']['output'];
  /** Set when the operation returned an error (for subscriptions only the start error, if any). */
  error?: Maybe<Scalars['String']['output']>;
  /** GraphQL operation/field name, e.g. addPreplanExam. */
  name: Scalars['String']['output'];
  time: Scalars['Time']['output'];
  /** mutation | subscription | upload */
  type: Scalars['String']['output'];
  /**
   * The operator (Prüfungsplaner) who triggered the operation; from the local
   * operator.* config (empty for entries written before this was configured).
   */
  user?: Maybe<Scalars['String']['output']>;
};

/**
 * The current user's own account: identity (from the IdP via the auth proxy,
 * read-only) plus editable self-service settings — the Kürzel (shortname) and the
 * per-user Jira Personal Access Token (stored encrypted in the DB, never returned).
 */
export type MyAccount = {
  __typename?: 'MyAccount';
  email: Scalars['String']['output'];
  /** Whether an (encrypted) Jira PAT is stored for this user. */
  jiraTokenSet: Scalars['Boolean']['output'];
  /** When the Jira PAT was last set (null if none). */
  jiraTokenUpdatedAt?: Maybe<Scalars['Time']['output']>;
  name: Scalars['String']['output'];
  role: Role;
  /** Effective Kürzel: the user's own override if set, otherwise the ZPA default. */
  shortname: Scalars['String']['output'];
  /** The Kürzel from the matching ZPA teacher record (for display / reset), empty if none. */
  shortnameFromZpa: Scalars['String']['output'];
};

export type Nta = {
  __typename?: 'NTA';
  compensation: Scalars['String']['output'];
  deactivated: Scalars['Boolean']['output'];
  deltaDurationPercent: Scalars['Int']['output'];
  email?: Maybe<Scalars['String']['output']>;
  from: Scalars['String']['output'];
  lastSemester?: Maybe<Scalars['String']['output']>;
  mtknr: Scalars['String']['output'];
  name: Scalars['String']['output'];
  needsHardware: Scalars['Boolean']['output'];
  needsRoomAlone: Scalars['Boolean']['output'];
  program: Scalars['String']['output'];
  until: Scalars['String']['output'];
};

export type NtaInput = {
  compensation: Scalars['String']['input'];
  deltaDurationPercent: Scalars['Int']['input'];
  email?: InputMaybe<Scalars['String']['input']>;
  from: Scalars['String']['input'];
  mtknr: Scalars['String']['input'];
  name: Scalars['String']['input'];
  needsHardware: Scalars['Boolean']['input'];
  needsRoomAlone: Scalars['Boolean']['input'];
  program: Scalars['String']['input'];
  until: Scalars['String']['input'];
};

export type NtaList = {
  __typename?: 'NTAList';
  /** Display name, e.g. FK 07 or FK 21 (MUC.DAI). */
  faculty: Scalars['String']['output'];
  filename: Scalars['String']['output'];
  /** Faculty number with two digits, e.g. 07 or 21. */
  fk: Scalars['String']['output'];
  importedAt: Scalars['Time']['output'];
  importedBy?: Maybe<Scalars['String']['output']>;
  rows: Array<NtaListRow>;
  /** Semester id of the list (e.g. 2026-WS); empty if unknown. */
  semester: Scalars['String']['output'];
  /** Whether the list belongs to the active semester. */
  semesterMatches: Scalars['Boolean']['output'];
  /** Export time of the list. */
  stand?: Maybe<Scalars['Time']['output']>;
  warnings: Array<Scalars['String']['output']>;
};

export enum NtaListApplyAction {
  Add = 'ADD',
  Update = 'UPDATE'
}

export type NtaListApplyItem = {
  action: NtaListApplyAction;
  nta: NtaInput;
};

export type NtaListApplyResult = {
  __typename?: 'NTAListApplyResult';
  added: Scalars['Int']['output'];
  updated: Scalars['Int']['output'];
};

export type NtaListFieldChange = {
  __typename?: 'NTAListFieldChange';
  /** Field name of NTAInput. */
  field: Scalars['String']['output'];
  /** German label for the GUI. */
  label: Scalars['String']['output'];
  new: Scalars['String']['output'];
  old: Scalars['String']['output'];
  /** False for differences that do not change how the exam is planned (name, text). */
  significant: Scalars['Boolean']['output'];
};

export type NtaListPreview = {
  __typename?: 'NTAListPreview';
  lists: Array<NtaList>;
  /** Whether Primuss registrations exist for the semester; without them there is nothing to compare. */
  primussRegsAvailable: Scalars['Boolean']['output'];
};

export type NtaListProposal = {
  __typename?: 'NTAListProposal';
  compensation: Scalars['String']['output'];
  deltaDurationPercent: Scalars['Int']['output'];
  email?: Maybe<Scalars['String']['output']>;
  from: Scalars['String']['output'];
  mtknr: Scalars['String']['output'];
  name: Scalars['String']['output'];
  needsHardware: Scalars['Boolean']['output'];
  needsRoomAlone: Scalars['Boolean']['output'];
  program: Scalars['String']['output'];
  until: Scalars['String']['output'];
};

export type NtaListReg = {
  __typename?: 'NTAListReg';
  primussAncode: Scalars['Int']['output'];
  /** Study program in the master data, if the code could be resolved. */
  program: Scalars['String']['output'];
  /** Program code as in the list or in Primuss, e.g. IF-B or IF. */
  stg: Scalars['String']['output'];
};

export type NtaListRow = {
  __typename?: 'NTAListRow';
  /** Start of studies as semester id (e.g. 2025-WS), or the raw value if unknown. */
  beginnStudium: Scalars['String']['output'];
  /** Differences between the master data and the proposal (CHANGED). */
  changes: Array<NtaListFieldChange>;
  /** The free text of the list. */
  compensation: Scalars['String']['output'];
  /** The NTA in the master data, if there is one. */
  existing?: Maybe<NtaListProposal>;
  existingDeactivated: Scalars['Boolean']['output'];
  /** When this student first appeared in a list of this faculty. */
  firstSeen: Scalars['Time']['output'];
  infos: Array<Scalars['String']['output']>;
  line: Scalars['Int']['output'];
  mtknr: Scalars['String']['output'];
  /** Name, Vorname */
  name: Scalars['String']['output'];
  problems: Array<Scalars['String']['output']>;
  /** What would be written to the master data; fits NTAInput. */
  proposal: NtaListProposal;
  regs: Array<NtaListReg>;
  /** Registrations in the list that Primuss does not have (any more). */
  regsOnlyInList: Array<NtaListReg>;
  /** Registrations in Primuss that the list does not have (yet). */
  regsOnlyInPrimuss: Array<NtaListReg>;
  status: NtaListRowStatus;
  /** Study program as in the list, e.g. IF-B. */
  stg: Scalars['String']['output'];
  /** The raw validity of the list: * or e.g. 226:127. */
  validity: Scalars['String']['output'];
};

export enum NtaListRowStatus {
  /** The master data differs from the list. */
  Changed = 'CHANGED',
  /** No NTA with this mtknr in the master data. */
  New = 'NEW',
  /** The row could not be read completely; check and complete it before applying. */
  Problem = 'PROBLEM',
  /** The master data matches the list. */
  Unchanged = 'UNCHANGED'
}

export type NtaWithRegs = {
  __typename?: 'NTAWithRegs';
  nta: Nta;
  regs?: Maybe<StudentRegsPerStudent>;
};

export type NtaWithRegsByExam = {
  __typename?: 'NTAWithRegsByExam';
  exam: ZpaExam;
  ntas?: Maybe<Array<NtaWithRegs>>;
};

export type NtaWithRegsByExamAndTeacher = {
  __typename?: 'NTAWithRegsByExamAndTeacher';
  exams?: Maybe<Array<NtaWithRegsByExam>>;
  teacher: Teacher;
};

export enum NotificationMode {
  Daily = 'DAILY',
  Immediate = 'IMMEDIATE',
  Off = 'OFF'
}

export type NotificationSetting = {
  __typename?: 'NotificationSetting';
  mode: NotificationMode;
  /** The last change shown in the overview. */
  seenUpTo: Scalars['Int']['output'];
  unseen: Array<UnseenActivity>;
};

export type NtaRoomAloneWaiver = {
  __typename?: 'NtaRoomAloneWaiver';
  ancode: Scalars['Int']['output'];
  mtknr: Scalars['String']['output'];
  reason: Scalars['String']['output'];
};

/** Eine Operation mit ihrer Häufigkeit. */
export type OperationCount = {
  __typename?: 'OperationCount';
  count: Scalars['Int']['output'];
  name: Scalars['String']['output'];
};

/** OptimizerConstraint describes one applied constraint (for the read-only view). */
export type OptimizerConstraint = {
  __typename?: 'OptimizerConstraint';
  description: Scalars['String']['output'];
  /** hard | soft */
  kind: Scalars['String']['output'];
  name: Scalars['String']['output'];
  /** display priority (lower = more important). */
  tier: Scalars['Int']['output'];
  title: Scalars['String']['output'];
  /** soft-constraint weight (0 for hard). */
  weight: Scalars['Float']['output'];
};

/**
 * OptimizerProgress is the structured payload of a PROGRESS LogLine, mirroring the
 * simulated-annealing optimizer snapshot.
 */
export type OptimizerProgress = {
  __typename?: 'OptimizerProgress';
  balance: Scalars['Boolean']['output'];
  bestCost: Scalars['Float']['output'];
  iteration: Scalars['Int']['output'];
  total: Scalars['Int']['output'];
  unfilled: Scalars['Int']['output'];
};

/**
 * PermanentNonInvigilator is a teacher who does no invigilation duty (e.g.
 * retired, or a role/leave-bound exemption). It lives in the global plexams
 * database and therefore carries over between semesters; it implies
 * isNotInvigilator for the semesters it applies to.
 */
export type PermanentNonInvigilator = {
  __typename?: 'PermanentNonInvigilator';
  /** Denormalized display name, kept so the entry stays readable even after the teacher has left the FK07 invigilator pool. */
  name: Scalars['String']['output'];
  reason: Scalars['String']['output'];
  teacherID: Scalars['Int']['output'];
  /**
   * First semester the exemption applies to (inclusive, label like "2026-SS");
   * null = open (applies to all earlier semesters too).
   */
  validFrom?: Maybe<Scalars['String']['output']>;
  /**
   * Last semester the exemption applies to (inclusive, label like "2026-SS"); null
   * = open (never retires). Set this to retire an exemption without deleting the record.
   */
  validUntil?: Maybe<Scalars['String']['output']>;
};

export type PlanEntry = {
  __typename?: 'PlanEntry';
  ancode: Scalars['Int']['output'];
  /** true for an exam placed by another faculty (kept when the generated plan is reset). */
  external: Scalars['Boolean']['output'];
  locked: Scalars['Boolean']['output'];
  /** fixed by the EXaHM/SEB room phase (phase A), distinct from the manual lock. */
  phaseFixed: Scalars['Boolean']['output'];
  /** The absolute start time — the source of truth for the placement. */
  starttime: Scalars['Time']['output'];
};

export type Planer = {
  __typename?: 'Planer';
  /** Override for the Cc added to every real send; null/empty => defaultMail. */
  cc?: Maybe<Scalars['String']['output']>;
  /** The server default email (planer.email) — the GUI shows it as the placeholder. */
  defaultEmail: Scalars['String']['output'];
  /** Derived default for testMail/cc: the planner email with +plexams (e.g. x+plexams@hm.edu). */
  defaultMail: Scalars['String']['output'];
  /** The server default name (planer.name) — the GUI shows it as the placeholder. */
  defaultName: Scalars['String']['output'];
  /** The Cc actually added to real sends (override → config → defaultMail). */
  effectiveCc: Scalars['String']['output'];
  /** The noreply address actually used (override → config → noreply+plexams@hm.edu). */
  effectiveNoreplyMail: Scalars['String']['output'];
  /** The noreply display name actually used (override → config → default). */
  effectiveNoreplyName: Scalars['String']['output'];
  /** The address dry-run mails actually go to (override → config → defaultMail). */
  effectiveTestMail: Scalars['String']['output'];
  /** Resolved email: this semester's own, or the server default when inherited. */
  email: Scalars['String']['output'];
  /** True when this semester has no planner of its own and name/email come from the server config. */
  inherited: Scalars['Boolean']['output'];
  /** Resolved name: this semester's own, or the server default when inherited. */
  name: Scalars['String']['output'];
  /** Override for the noreply From/Reply-To address of JIRA-answered mails; null/empty => noreply+plexams@hm.edu. */
  noreplyMail?: Maybe<Scalars['String']['output']>;
  /** Override for the noreply display name; null/empty => "Prüfungsplanung FK07 (NOREPLY)". */
  noreplyName?: Maybe<Scalars['String']['output']>;
  /** Override for the dry-run recipient; null/empty => defaultMail. */
  testMail?: Maybe<Scalars['String']['output']>;
};

export type PlannedExam = {
  __typename?: 'PlannedExam';
  ancode: Scalars['Int']['output'];
  /** internal/external ancode identity of the exam (zpaAncode + program-scoped primussAncodes) */
  ancodes: Ancodes;
  conflicts: Array<ZpaConflict>;
  constraints?: Maybe<Constraints>;
  /** students listed in several Sammellisten, see AssembledExam.duplicateRegs */
  duplicateRegs?: Maybe<Array<DuplicateStudentReg>>;
  mainExamer: Teacher;
  maxDuration: Scalars['Int']['output'];
  ntas: Array<Nta>;
  planEntry?: Maybe<PlanEntry>;
  plannedRooms?: Maybe<Array<PlannedRoom>>;
  primussExams: Array<EnhancedPrimussExam>;
  studentRegsCount: Scalars['Int']['output'];
  zpaExam: ZpaExam;
};

export type PlannedRoom = {
  __typename?: 'PlannedRoom';
  ancode: Scalars['Int']['output'];
  /** Seats of the exam's free-seat buffer (Platz-Puffer) in this room: taken, but no student sits there. */
  bufferSeats: Scalars['Int']['output'];
  duration: Scalars['Int']['output'];
  handicap: Scalars['Boolean']['output'];
  handicapRoomAlone: Scalars['Boolean']['output'];
  ntaMtknr?: Maybe<Scalars['String']['output']>;
  prePlanned: Scalars['Boolean']['output'];
  reserve: Scalars['Boolean']['output'];
  room: Room;
  /** Absolute start time of the exam using this room. */
  starttime?: Maybe<Scalars['Time']['output']>;
  studentsInRoom: Array<Scalars['String']['output']>;
};

export type PlanningCondition = {
  __typename?: 'PlanningCondition';
  /**
   * true when the condition is computed automatically from the underlying data
   * (read-only: it cannot be toggled by hand, done follows the data).
   */
  auto: Scalars['Boolean']['output'];
  /** true when the condition (milestone) is reached. */
  done: Scalars['Boolean']['output'];
  /** If set, the area this condition gates while done (e.g. ROOMS, INVIGILATIONS); null if it is not a gate. */
  gate?: Maybe<PlanningGate>;
  key: Scalars['String']['output'];
  phase: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

/** Areas that can be locked by a published gate. */
export enum PlanningGate {
  Exams = 'EXAMS',
  Invigilations = 'INVIGILATIONS',
  Rooms = 'ROOMS'
}

export type PlanningPhase = {
  __typename?: 'PlanningPhase';
  conditions: Array<PlanningCondition>;
  key: Scalars['String']['output'];
  title: Scalars['String']['output'];
};

export type PlanningState = {
  __typename?: 'PlanningState';
  /** Areas whose generation is currently locked because a gate condition is set. */
  blockedAreas: Array<PlanningGate>;
  phases: Array<PlanningPhase>;
};

/** A personal access token of the portal, as an admin sees it -- never the secret. */
export type PortalAccessToken = {
  __typename?: 'PortalAccessToken';
  createdAt: Scalars['Time']['output'];
  description: Scalars['String']['output'];
  expiresAt: Scalars['Time']['output'];
  id: Scalars['String']['output'];
  lastUsedAt?: Maybe<Scalars['Time']['output']>;
  ownerEmail: Scalars['String']['output'];
  revokedAt?: Maybe<Scalars['Time']['output']>;
  scope: Scalars['String']['output'];
};

/** A login whose portal access is withdrawn. A planner role is unaffected. */
export type PortalLoginBlock = {
  __typename?: 'PortalLoginBlock';
  createdAt: Scalars['Time']['output'];
  createdBy: Scalars['String']['output'];
  email: Scalars['String']['output'];
  reason: Scalars['String']['output'];
};

export type PreExam = {
  __typename?: 'PreExam';
  constraints?: Maybe<Constraints>;
  planEntry?: Maybe<PlanEntry>;
  zpaExam: ZpaExam;
};

/**
 * PrePlannedInvigilation fixes an invigilator for a room (or the reserve) in a
 * slot before the automatic invigilation planning runs. roomName is null for a
 * reserve invigilation.
 */
export type PrePlannedInvigilation = {
  __typename?: 'PrePlannedInvigilation';
  invigilatorID: Scalars['Int']['output'];
  isReserve: Scalars['Boolean']['output'];
  roomName?: Maybe<Scalars['String']['output']>;
  /** Absolute start time. */
  starttime?: Maybe<Scalars['Time']['output']>;
};

export type PrePlannedRoom = {
  __typename?: 'PrePlannedRoom';
  ancode: Scalars['Int']['output'];
  /** written by the EXaHM/SEB phase as its room proposal (replaced by the next run), not entered by hand. */
  generated: Scalars['Boolean']['output'];
  mtknr?: Maybe<Scalars['String']['output']>;
  reserve: Scalars['Boolean']['output'];
  roomName: Scalars['String']['output'];
  /** Optional exact number of students planned for this room; taken verbatim when generating. */
  seats?: Maybe<Scalars['Int']['output']>;
};

export type PreplanBookingProposal = {
  __typename?: 'PreplanBookingProposal';
  /** Graded summary (same levels as the pre-plan validation). */
  findings: Array<PreplanFinding>;
  /** Pre-exams that would get a slot with the proposed bookings. */
  newlyPlaced: Array<PreplanPlacement>;
  /** Pre-exams that stay without a slot even when every free Anny room is booked. */
  stillUnplacedIDs: Array<Scalars['Int']['output']>;
  /** The rooms to book, merged per room and contiguous time window, sorted by time. */
  suggestions: Array<PreplanBookingSuggestion>;
  /** How many pre-exams have no slot right now. */
  unplacedNow: Scalars['Int']['output'];
};

/** One room to book in Anny, with the time window it is needed for. */
export type PreplanBookingSuggestion = {
  __typename?: 'PreplanBookingSuggestion';
  from: Scalars['Time']['output'];
  /** Exam kinds in these slots (EXaHM/SEB). */
  kinds: Array<Scalars['String']['output']>;
  /** Modules the room is needed for. */
  modules: Array<Scalars['String']['output']>;
  room: Scalars['String']['output'];
  /** Seats of the room (EXaHM/physical). */
  seats: Scalars['Int']['output'];
  /** Slot start times this booking covers. */
  starttimes: Array<Scalars['Time']['output']>;
  until: Scalars['Time']['output'];
};

/** The content of an EXaHM/SEB entry. */
export type PreplanEntry = {
  __typename?: 'PreplanEntry';
  durationMin?: Maybe<Scalars['Int']['output']>;
  examKind: Scalars['String']['output'];
  expectedStudents: Scalars['Int']['output'];
  module: Scalars['String']['output'];
  programs: Array<Scalars['String']['output']>;
  remark: Scalars['String']['output'];
};

/**
 * A manually entered pseudo-exam for the SEB/EXaHM pre-planning, captured before the
 * ZPA exam list / Primuss data exist. Linked to a ZPA ancode later (phase 4).
 */
export type PreplanExam = {
  __typename?: 'PreplanExam';
  /** Set once linked to a real ZPA exam. */
  ancode?: Maybe<Scalars['Int']['output']>;
  /**
   * PRE-EXAM ids that may run at the same time / right after this one despite sharing a
   * study program (no common students). Cancels the spreading for that pair.
   */
  canShareSlot?: Maybe<Array<Scalars['Int']['output']>>;
  /**
   * Constraints captured during pre-planning (room restrictions, same-slot, …),
   * carried over to the ZPA exam on linking. In sameSlot the ints are PRE-EXAM ids.
   */
  constraints?: Maybe<Constraints>;
  /** Exam duration in minutes. Always set: left empty on input it defaults to 90. */
  duration?: Maybe<Scalars['Int']['output']>;
  /** EXaHM | SEB */
  examKind: Scalars['String']['output'];
  examerID: Scalars['Int']['output'];
  /** Snapshot of the examer's name. */
  examerName: Scalars['String']['output'];
  expectedStudents: Scalars['Int']['output'];
  id: Scalars['Int']['output'];
  /** True when the slot is pinned and survives a re-run of the automatic assignment. */
  isFixed: Scalars['Boolean']['output'];
  module: Scalars['String']['output'];
  /**
   * PRE-EXAM ids that should not run at the same time as this one (same students). Soft:
   * the assignment spreads them apart (different days, else maximum slot distance).
   */
  notSameSlot?: Maybe<Array<Scalars['Int']['output']>>;
  notes?: Maybe<Scalars['String']['output']>;
  /** Absolute start time the pre-exam is assigned to (null = not yet assigned). */
  plannedStarttime?: Maybe<Scalars['Time']['output']>;
  /** StudyProgram shortnames. */
  programs: Array<Scalars['String']['output']>;
};

export type PreplanExamInput = {
  /**
   * Exam duration in minutes. Optional: empty (or <= 0) stores the standard 90 minutes,
   * so a pre-exam is never gated with a guessed duration.
   */
  duration?: InputMaybe<Scalars['Int']['input']>;
  examKind: Scalars['String']['input'];
  examerID: Scalars['Int']['input'];
  expectedStudents: Scalars['Int']['input'];
  module: Scalars['String']['input'];
  notes?: InputMaybe<Scalars['String']['input']>;
  programs: Array<Scalars['String']['input']>;
};

/** One graded finding of the pre-plan validation (same levels as ValidationFinding). */
export type PreplanFinding = {
  __typename?: 'PreplanFinding';
  level: ValidationLevel;
  message: Scalars['String']['output'];
};

export type PreplanKindNeed = {
  __typename?: 'PreplanKindNeed';
  examCount: Scalars['Int']['output'];
  /** Names of the suggested rooms (largest first). */
  rooms: Array<Scalars['String']['output']>;
  /** Greedily suggested number of rooms of this kind to cover the seats. */
  roomsSuggested: Scalars['Int']['output'];
  /** Rooms still to book in Anny to cover the demand (largest first); empty when enough is booked. */
  roomsToBook: Array<Scalars['String']['output']>;
  /** Total seats available across all rooms of this kind (per slot ceiling). */
  seatsAvailable: Scalars['Int']['output'];
  /** Seats already booked in Anny for this slot (0 for the unslotted bucket). */
  seatsBooked: Scalars['Int']['output'];
  seatsNeeded: Scalars['Int']['output'];
};

export type PreplanOverview = {
  __typename?: 'PreplanOverview';
  slots: Array<PreplanSlotNeed>;
};

/** A proposed slot for a pre-exam (not persisted). */
export type PreplanPlacement = {
  __typename?: 'PreplanPlacement';
  examKind: Scalars['String']['output'];
  expectedStudents: Scalars['Int']['output'];
  id: Scalars['Int']['output'];
  module: Scalars['String']['output'];
  starttime: Scalars['Time']['output'];
};

export type PreplanProgramConflict = {
  __typename?: 'PreplanProgramConflict';
  modules: Array<Scalars['String']['output']>;
  preplanExamIDs: Array<Scalars['Int']['output']>;
  program: Scalars['String']['output'];
};

export type PreplanRule = {
  __typename?: 'PreplanRule';
  /** One- or two-sentence German explanation, including the relevant values. */
  description: Scalars['String']['output'];
  kind: PreplanRuleKind;
  /** Short German title. */
  title: Scalars['String']['output'];
};

export enum PreplanRuleKind {
  /** Must always hold; a plan violating it is invalid. */
  Hard = 'HARD',
  /** Optimization goal; the solver trades these off (weighted). */
  Soft = 'SOFT'
}

export type PreplanSameSlotGroup = {
  __typename?: 'PreplanSameSlotGroup';
  /** true when every member is connected (the same-slot is fully carried over to the ZPA exams). */
  complete: Scalars['Boolean']['output'];
  members: Array<PreplanSameSlotMember>;
};

export type PreplanSameSlotMember = {
  __typename?: 'PreplanSameSlotMember';
  ancode?: Maybe<Scalars['Int']['output']>;
  /** true when this member is linked to a ZPA ancode. */
  connected: Scalars['Boolean']['output'];
  examKind: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  module: Scalars['String']['output'];
};

export type PreplanSlotNeed = {
  __typename?: 'PreplanSlotNeed';
  /** Programs that appear in more than one pre-exam of this slot (possible clash). */
  conflicts: Array<PreplanProgramConflict>;
  exahm: PreplanKindNeed;
  seb: PreplanKindNeed;
  /** null starttime = the bucket of pre-exams without a slot yet. */
  starttime?: Maybe<Scalars['Time']['output']>;
};

export type PreplanValidation = {
  __typename?: 'PreplanValidation';
  assignedCount: Scalars['Int']['output'];
  /**
   * Graded findings. Small SEB exams that fit the R-building (no Anny booking needed)
   * are warnings, real capacity shortfalls are errors.
   */
  findings: Array<PreplanFinding>;
  /** Human-readable findings (German), flat text at all levels (kept for backward compatibility; prefer findings). */
  messages: Array<Scalars['String']['output']>;
  /** True when there are no error-level findings; warnings and infos do not fail the validation. */
  ok: Scalars['Boolean']['output'];
  /** Why the validation was skipped, if skipped. */
  skipReason?: Maybe<Scalars['String']['output']>;
  /**
   * True when the validation did not run because there are no SEB/EXaHM pre-exams yet.
   * Not a failure — render neutrally ("übersprungen"), not as a green pass.
   */
  skipped: Scalars['Boolean']['output'];
  /** ids of pre-exams without a slot. */
  unassignedIDs: Array<Scalars['Int']['output']>;
};

export type PrimussExam = {
  __typename?: 'PrimussExam';
  ancode: Scalars['Int']['output'];
  examType: Scalars['String']['output'];
  mainExamer: Scalars['String']['output'];
  module: Scalars['String']['output'];
  presence: Scalars['String']['output'];
  program: Scalars['String']['output'];
};

export type PrimussExamAncode = {
  __typename?: 'PrimussExamAncode';
  ancode: Scalars['Int']['output'];
  numberOfStuds: Scalars['Int']['output'];
  program: Scalars['String']['output'];
};

export type PrimussExamByProgram = {
  __typename?: 'PrimussExamByProgram';
  exams: Array<PrimussExamWithCount>;
  program: Scalars['String']['output'];
};

export type PrimussExamInput = {
  ancode: Scalars['Int']['input'];
  program: Scalars['String']['input'];
};

export type PrimussExamWithCount = {
  __typename?: 'PrimussExamWithCount';
  ancode: Scalars['Int']['output'];
  /** true if this Primuss exam is connected to a ZPA or external (MUC.DAI) exam. */
  connected: Scalars['Boolean']['output'];
  examType: Scalars['String']['output'];
  mainExamer: Scalars['String']['output'];
  module: Scalars['String']['output'];
  /**
   * true if connected to a ZPA exam selected to be planned by us (a subset of
   * connected; false for external/MUC.DAI links or not-to-plan ZPA exams).
   */
  plannedZPA: Scalars['Boolean']['output'];
  presence: Scalars['String']['output'];
  program: Scalars['String']['output'];
  studentRegsCount: Scalars['Int']['output'];
};

/** A joint study program and the exams of ours its students write. */
export type ProgramPin = {
  __typename?: 'ProgramPin';
  /** our exams (not those of other faculties) with students of this program, sorted. */
  ancodes: Array<Scalars['Int']['output']>;
  /** the joint faculty, e.g. MUC.DAI. */
  jointFaculty?: Maybe<Scalars['String']['output']>;
  pinned: Scalars['Boolean']['output'];
  program: Scalars['String']['output'];
  /** how many of them have a time -- only those can be held. */
  withTime: Scalars['Int']['output'];
};

export type ProgramSpread = {
  __typename?: 'ProgramSpread';
  avgExamsPerStudent: Scalars['Float']['output'];
  avgMinFreeDays: Scalars['Float']['output'];
  freeDayShare: Scalars['Float']['output'];
  /** True when too few multi-exam students back the shares to be meaningful (read them with care). */
  lowSampleSize: Scalars['Boolean']['output'];
  multiExamStudentCount: Scalars['Int']['output'];
  program: Scalars['String']['output'];
  sameDayShare: Scalars['Float']['output'];
  studentCount: Scalars['Int']['output'];
};

export type Query = {
  __typename?: 'Query';
  /** Problems with the identities of the active semester's teachers and with the aliases. */
  accessIdentityReport: Array<IdentityProblem>;
  accessResolveLogin: ResolvedLogin;
  /**
   * Additional exams: fully specified entries that are appended to the ZPA upload
   * but are not part of the normal plan (replaces publish.additionalExams).
   */
  additionalExams: Array<AdditionalExam>;
  /** Plattform-Überblick für Admins (Zugriff/Rollen, Auto-Sync, Aktivität/Audit, Backup, Semester). Erfordert Rolle ADMIN. */
  adminOverview: AdminOverview;
  allAnnyBookings: Array<AnnyBooking>;
  allProgramsInPlan?: Maybe<Array<Scalars['String']['output']>>;
  allSemesterNames: Array<Semester>;
  allowedSlots?: Maybe<Array<Slot>>;
  ancodesInPlan?: Maybe<Array<Scalars['Int']['output']>>;
  annyBookings: Array<AnnyBooking>;
  /** The Anny settings stored in the DB (the token stays in the config file). */
  annyConfig: AnnyConfig;
  assembledExam?: Maybe<AssembledExam>;
  assembledExams: Array<AssembledExam>;
  /**
   * State of the cached assembled exams. dirty=true means an input changed since the
   * last generation (connected exams, zpa-exams-to-plan, constraints, NTAs, imports),
   * so the assembled exams — and everything derived from them (planned exams) — are
   * stale and should be regenerated.
   */
  assembledExamsState: AssembledExamsState;
  awkwardSlots: Array<Slot>;
  /**
   * Whether the current semester has changes the planner has not yet downloaded a
   * backup of, plus the relevant timestamps. Used by the GUI to prominently offer
   * the CSV export once something changed since the last one.
   *
   * lastDumpAt is stamped by /download/my-inputs-csv.zip. The whole-database
   * pg_dump is a cron job on the host and deliberately does not touch this: it is
   * the machine's backup, while this hint is aimed at the planner.
   */
  backupStatus: BackupStatus;
  /** All rooms blocked for a specific slot (not usable there, e.g. otherwise occupied). */
  blockedRooms: Array<BlockedRoom>;
  /**
   * Per slot of the exam period: the students of our own exams in the R- and in
   * the T-building, against the seats of the rooms allowed in that slot.
   */
  buildingLoadPerSlot: Array<BuildingLoad>;
  /** Auto-detected canShareSlot candidates (parallel sections: same module in the same program) not yet declared. */
  canShareSlotSuggestions: Array<ExamPair>;
  conflictingAncodes?: Maybe<Array<Conflict>>;
  connectedExam?: Maybe<ConnectedExam>;
  connectedExams: Array<ConnectedExam>;
  constraintForAncode?: Maybe<Constraints>;
  /**
   * The expected layout of every CSV the GUI lets a planner upload: the dataset CSVs
   * (backup/restore of the planner's inputs) and the exam list of a faculty for the joint
   * study programs. The GUI shows it next to each upload, so a file meant for another
   * import is noticed before it is uploaded. The example rows are made up.
   */
  csvFormats: Array<CsvFormat>;
  /** The feedback deadline proposed for a mail sent today (today + 7 days, noon local time). */
  defaultEmailFeedbackDate: Scalars['Time']['output'];
  /** The current dry-run recipient status (session override vs. configured default) for the Probeläufe page. */
  dryRunTestMail: DryRunTestMailStatus;
  emailAttachments: Array<EmailAttachmentInfo>;
  /** The helper functions available in every email template (jiraURL, plural, …). */
  emailTemplateFunctions: Array<EmailTemplateFunction>;
  /** All editable email templates with their effective Markdown, description and variables. */
  emailTemplates: Array<EmailTemplate>;
  /**
   * Per-ancode exam duration overrides. They are only applied to exams whose ZPA
   * duration is 0 (i.e. not set in the ZPA); they feed the assembled exams.
   */
  examDurationOverrides: Array<ExamDurationOverride>;
  /** Compare the aids of all ZPA exams with our EXaHM/SEB marking. */
  examMeansCheck: ExamMeansCheckOverview;
  /**
   * Candidates for the consolidated exam-planning info email (replacing the separate
   * constraints + prepared emails): one entry per examer — every examer with at least one
   * exam I plan (toPlan and not notPlannedByMe, any faculty), plus the FK07 examers who do
   * have ZPA exam(s) this semester but none that I plan. Examers without any ZPA exam, and
   * non-FK07 examers without a planned exam, are excluded. For selecting/deselecting
   * recipients before sending. No slot/date is included.
   */
  examPlanningMailRecipients: Array<ExamPlanningMailRecipient>;
  /**
   * Summary of the EXaHM/SEB room phase for the GUI: how many EXaHM/SEB exams are planned and
   * how many of those are frozen (phaseFixed) for phase B. Use allFixed to decide whether to
   * warn before running generateExamSchedule (phase B), and planned/fixed to show the state
   * next to the fix/unfix buttons.
   */
  examRoomsPhaseState: ExamRoomsPhaseState;
  /** Conflicts of the current plan, to review (accept per student). */
  examScheduleConflicts: Array<ExamScheduleConflict>;
  /** The read-only list of hard/soft constraints the exam-schedule generator applies. */
  examScheduleConstraints: Array<OptimizerConstraint>;
  /**
   * Student-centric quality statistics of the current plan: how well the exams are
   * spread out in time for the individual students. Covers our OWN students (enrolled in
   * an FK07 or MUC.DAI program) with at most `maxRegularNonRepeatExams` non-repeat exams —
   * the most anyone can have in a normal course of study; students beyond that (many
   * repeat registrations) are excluded from the figures and only summarized via
   * `excludedStudentCount` / `allFreeDayShare`, since including them barely moves the
   * aggregate.
   *
   * Aggregates the gaps between each student's consecutive exams (NTA-aware, absolute
   * times, calendar-day gaps) into human-readable shares (e.g. "share of students with at
   * least one exam-free day between all their exams"), a distribution histogram, a
   * per-program breakdown and a Carter-style proximity index.
   *
   * Spurious pairs are dropped from the gap statistics (as ValidateConflicts does):
   * two exams of other faculties (not ours to resolve) and two exams declared same-slot
   * or can-share-slot (a student may not sit both, so the registration is invalid). Only
   * registrations that appear in the plan are counted (to-plan ZPA exams and external
   * exams); not-to-plan ZPA exams (e.g. Modularbeiten) and orphan MUC.DAI Primuss
   * registrations are already excluded upstream.
   *
   * Same data feeds the GUI and the printable PDF (/download/pdf/spread-statistics).
   */
  examSpreadStatistics: ExamSpreadStatistics;
  /**
   * The latest manual changes to exam times (setExamTime, fixExamTime and undos of
   * them), newest first. A limit of 0 or less returns all of them; default 20.
   */
  examTimeChanges: Array<ExamTimeChange>;
  examerInPlan?: Maybe<Array<ExamerInPlan>>;
  /**
   * examersWithExamsPlannedByMe returns the main examers of all planned exams that
   * are planned by me (not flagged NotPlannedByMe).
   */
  examersWithExamsPlannedByMe: Array<Teacher>;
  examsAt?: Maybe<Array<PlannedExam>>;
  /** Exam pairs declared as allowed to share a slot (no student legitimately sits both). */
  examsCanShareSlot: Array<ExamPair>;
  /**
   * examsNotOnSlotGrid returns the planned exams whose absolute start time is NOT one of the
   * semester's standard slot start times (e.g. another faculty's exam placed at 11:00). They
   * are invisible in a purely slot-by-slot grid, so the GUI must surface them separately —
   * e.g. rendered in the slot whose time window they overlap, with the real start time shown.
   */
  examsNotOnSlotGrid: Array<PlannedExam>;
  examsWithNtas: Array<PlannedExam>;
  examsWithoutSlot: Array<PlannedExam>;
  fk07programs: Array<Fk07Program>;
  /**
   * Global generation tuning: the invigilation optimizer (simulated annealing)
   * parameters. Stored in the global plexams database; the config file is only a
   * seed/fallback. Steers invigilation generation. (The room/invigilation turnaround
   * moved to the per-semester config as timelagMin.)
   */
  generationConfig: GenerationConfig;
  /** Every kind of inquiry in the active semester; kinds not set up yet come back as DRAFT. */
  inquiries: Array<Inquiry>;
  /** Changes through the portal, newest first. All semesters unless filtered. */
  inquiryActivity: Array<InquiryActivity>;
  /** Submissions not looked at yet, per semester and kind -- all semesters. */
  inquiryInboxSummary: Array<InquiryInboxEntry>;
  /** Submissions of a kind in the active semester. */
  inquirySubmissions: Array<InquirySubmission>;
  invigilator?: Maybe<Teacher>;
  /**
   * All teachers in the invigilator pool, including the ones currently excluded
   * (isNotInvigilator / permanent). Use this to manage constraints for everyone —
   * invigilatorsWithReq only returns the ones who actually invigilate.
   */
  invigilatorCandidates: Array<Teacher>;
  /**
   * Per-invigilator constraints stored in the DB (managed via the GUI): whether
   * they do no invigilation at all, additional excluded whole days and time
   * windows when they cannot invigilate. These are merged on top of the ZPA requirements.
   */
  invigilatorConstraints: Array<InvigilatorConstraints>;
  invigilatorTodos?: Maybe<InvigilationTodos>;
  invigilators: Array<ZpaInvigilator>;
  /**
   * invigilatorsExcludedByConfig returns the invigilators who would do invigilation
   * duty (factor > 0) but are excluded only because isNotInvigilator is set in their
   * DB constraints (see invigilatorConstraints). People who are out anyway are not
   * listed. (The field name is kept for backwards compatibility.)
   */
  invigilatorsExcludedByConfig: Array<Invigilator>;
  invigilatorsForDay?: Maybe<InvigilatorsForDay>;
  invigilatorsWithReq: Array<Invigilator>;
  /** Verify the configured Jira connection (GET /rest/api/2/myself). */
  jiraConnection: JiraUser;
  /** Fetch a single Jira issue by key (e.g. "PLEX-42"). */
  jiraIssue: JiraIssue;
  /**
   * All open (not-done) issues, newest first. project falls back to the
   * jira.project config; omit both to span all visible projects.
   */
  jiraOpenIssues: Array<JiraIssue>;
  /**
   * The open issues grouped by JSM customer request type (Anfragetyp), groups
   * sorted by name. Only for service desk projects like FK07PP.
   */
  jiraOpenIssuesByRequestType: Array<JiraRequestTypeGroup>;
  /** The open issues grouped by issue type (groups sorted by type, empty groups omitted). */
  jiraOpenIssuesByType: Array<JiraIssueGroup>;
  /** List the workflow transitions currently available for an issue in its current status. */
  jiraTransitions: Array<JiraTransition>;
  jointExams: Array<JointExam>;
  /**
   * Suggested ZPA exams for linking an (unresolved) MUC.DAI exam, ranked: ZPA exams that
   * carry the program with a missing number (0/-1) first, then same-examer + similar
   * module, then either. For the GUI to confirm/correct the link.
   */
  jointZpaCandidates: Array<ZpaExam>;
  /**
   * The last EXaHM/SEB phase run of the semester (dry or written), so its outcome can still
   * be read after the page that started it was closed. Null before the first run. It is
   * what that run reported, not the current plan: exams moved by hand afterwards do not
   * show up in it. The next run replaces it.
   */
  lastExamRoomsPhaseRun?: Maybe<ExamRoomsPhaseRun>;
  loginAliases: Array<LoginAlias>;
  /**
   * The currently authenticated user — from the auth-proxy header, or the local dev
   * fallback when auth is disabled. The GUI uses it to show identity/role and adapt
   * the UI cosmetically; it is NEVER a security boundary (enforcement is in the backend).
   */
  me: User;
  /**
   * Audit log of mutating operations (mutations + data-changing subscriptions),
   * newest first. Filter by operation name, by an ancode referenced in the
   * arguments, by arbitrary argument key/value pairs, and/or a time range.
   */
  mutationLog: Array<MutationLogEntry>;
  /** Distinct operation names present in the mutation log (for a filter dropdown). */
  mutationLogNames: Array<Scalars['String']['output']>;
  /** The current user's account (identity + Kürzel + Jira-token status). */
  myAccount: MyAccount;
  myNotificationSetting: NotificationSetting;
  /**
   * A template for creating a new semester, seeded from the current semester's
   * config (slots/emails/go-slots carry over; the planner adjusts the dates).
   */
  newSemesterConfigDefaults: SemesterConfigInput;
  nta?: Maybe<NtaWithRegs>;
  /**
   * The NTA lists uploaded for the active semester (one per faculty, from the
   * SharePoint folder of the exam board), each row matched against the NTA master
   * data and against the Primuss registrations. Read-only: nothing is applied
   * until applyNTAList.
   */
  ntaListPreview: NtaListPreview;
  /** All accepted NTA room-alone waivers of the semester. */
  ntaRoomAloneWaivers: Array<NtaRoomAloneWaiver>;
  ntas?: Maybe<Array<Nta>>;
  ntasWithRegs?: Maybe<Array<Student>>;
  /** Number of open todos per link key of a kind, e.g. per phase. */
  openTodoCountsByLink: Array<TodoLinkCount>;
  /**
   * Teachers who never do invigilation duty again (e.g. retired). Global (plexams
   * DB), carries over between semesters; always implies isNotInvigilator.
   */
  permanentNonInvigilators: Array<PermanentNonInvigilator>;
  /**
   * The plan entries of the given exams, for showing their times next to them. Exams
   * without a time are left out. For an exam planned by another faculty the entry holds
   * the time entered for it (external = true).
   */
  planEntries: Array<PlanEntry>;
  /**
   * The planner in force for the current semester: the resolved name + email plus the
   * semester's sender-identity overrides. The server config (planer.*) supplies the
   * default; a semester may override it (setSemesterPlaner).
   */
  planer: Planer;
  plannedExam?: Maybe<PlannedExam>;
  plannedExams: Array<PlannedExam>;
  plannedRoomForStudent?: Maybe<PlannedRoom>;
  plannedRoomNames?: Maybe<Array<Scalars['String']['output']>>;
  plannedRoomNamesAt?: Maybe<Array<Scalars['String']['output']>>;
  plannedRooms: Array<PlannedRoom>;
  plannedRoomsAt?: Maybe<Array<PlannedRoom>>;
  /** The planning state (phases, conditions, currently locked areas). */
  planningState: PlanningState;
  portalAccessTokens: Array<PortalAccessToken>;
  portalLoginBlocks: Array<PortalLoginBlock>;
  preExamsAt?: Maybe<Array<PreExam>>;
  prePlannedInvigilations: Array<PrePlannedInvigilation>;
  prePlannedRooms: Array<PrePlannedRoom>;
  /**
   * Proposes the Anny bookings still missing so that every SEB/EXaHM pre-exam can be
   * planned. It computes with the rooms that are still FREE in Anny (a foreign booking
   * blocks a room, our own bookings do not) and changes nothing — neither the pre-exams
   * nor Anny. With keepAssigned the exams that already have a slot keep it and only the
   * unplaced ones are placed (minimal additional bookings); without it everything is
   * re-planned from scratch, so a proposal can also be made before booking anything.
   */
  preplanBookingSuggestions: PreplanBookingProposal;
  /**
   * The hard and soft rules the SEB/EXaHM pre-planning uses, as a human-readable list
   * for a read-only display in the GUI. Derived from the solver so it stays in sync.
   */
  preplanConstraints: Array<PreplanRule>;
  preplanExam?: Maybe<PreplanExam>;
  /**
   * Candidate ZPA exams for linking the given pre-exam, ranked by examer (same
   * teacher) and module-name similarity. Empty before the ZPA exams are imported.
   */
  preplanExamAncodeSuggestions: Array<ZpaExam>;
  /** SEB/EXaHM pre-planning pseudo-exams of this semester. */
  preplanExams: Array<PreplanExam>;
  /**
   * Room-need and program-overlap overview for the SEB/EXaHM pre-planning: per slot
   * (plus one entry with null day/slot for not-yet-slotted pre-exams) the seat demand
   * and a suggested set of rooms per kind, and the program overlaps within the slot.
   */
  preplanOverview: PreplanOverview;
  /**
   * Same-slot groups of pre-exams (>= 2 members) with each member's connection status, so
   * the GUI can show which members are still pending. The same-slot is only carried over to
   * the ZPA exams once every member of a group is connected (complete = true).
   */
  preplanSameSlotGroups: Array<PreplanSameSlotGroup>;
  primussExam: PrimussExam;
  primussExams?: Maybe<Array<Maybe<PrimussExamByProgram>>>;
  primussExamsForAnCode?: Maybe<Array<PrimussExam>>;
  /**
   * The joint study programs (MUC.DAI, MUC.HEALTH ...) with the exams of ours their
   * students write, and whether the program is held for "Terminplan generieren".
   */
  programPins: Array<ProgramPin>;
  /**
   * Headline numbers of the semester for the statistics page: how many exams we plan
   * ourselves, how many exams of other faculties we have to take into account, and how
   * many registrations fall on each. Unlike examSpreadStatistics this does not depend on
   * a generated plan and counts every student (also repeaters and students of other
   * faculties sitting our exams).
   */
  registrationCounts: RegistrationCounts;
  rejectedLogins: Array<RejectedLogin>;
  /**
   * Render the given Markdown for the named template against representative sample data and
   * return the HTML/text preview. Does not save. Used for the live preview + validation while
   * editing; a template error is returned in the preview's `error` field, not as a GraphQL error.
   */
  renderEmailTemplatePreview: EmailTemplatePreview;
  /** The read-only list of hard/soft constraints the room-plan generator (solver) applies. */
  roomPlanConstraints: Array<OptimizerConstraint>;
  /** Differences between the room requests and what the earlier mails told the building management (read-only). */
  roomRequestChanges: RoomRequestChanges;
  /** Dry-run: which existing room requests the current time rule would enlarge (read-only). */
  roomRequestTimeChanges: Array<RoomRequestTimeChange>;
  /** All building-management room requests of the semester. */
  roomRequests: Array<RoomRequest>;
  /** Dry-run: which management rooms would be requested for which exams (read-only, changes nothing). */
  roomRequestsPreview: Array<RoomRequestPreview>;
  rooms: Array<Room>;
  roomsAt?: Maybe<RoomsForSlot>;
  roomsForSlots: Array<RoomsForSlot>;
  /**
   * All rooms allowed at a time with their free seats and which exams already use
   * them — for sharing a room (e.g. as a reserve).
   */
  roomsWithFreeSeatsAt: Array<RoomWithFreeSeats>;
  roomsWithInvigilationsAt?: Maybe<InvigilationSlot>;
  /** Zustand des nächtlichen Auto-Syncs und des Admin-Digest-Versands. Erfordert Rolle ADMIN. */
  schedulerStatus: SchedulerStatus;
  semester: Semester;
  /** null when the semester has no config yet (fresh/empty DB) — create it via createSemester / init. */
  semesterConfig?: Maybe<SemesterConfig>;
  /** The raw, editable per-semester config (source of truth for the derived semesterConfig). */
  semesterConfigInput?: Maybe<SemesterConfigInput>;
  /**
   * Runtime information about the running plexams.go server: its build version
   * and the database it is connected to. Used e.g. for the GUI footer.
   */
  serverInfo: ServerInfo;
  /** Special-interest groups (named ancode lists) used for the Studierenden-Info PDFs. */
  specialInterests: Array<SpecialInterest>;
  studentByMtknr?: Maybe<Student>;
  /** All explicit per-student conflict decisions currently stored. */
  studentConflictDecisions: Array<StudentConflictDecision>;
  studentRegsForProgram?: Maybe<Array<StudentReg>>;
  studentRegsImportErrors: Array<RegWithError>;
  /**
   * State of the prepared student registrations (the per-student planned regs shown
   * via `students`). dirty=true means an input changed since the last generation
   * (connected exams, which exams are planned, NTAs, ZPA imports), so they should be
   * regenerated.
   */
  studentRegsState: StudentRegsState;
  students: Array<Student>;
  studentsByName: Array<Student>;
  /** All study programs (Studiengänge), global/cross-semester. */
  studyPrograms: Array<StudyProgram>;
  /**
   * Transfer history (imports from / uploads to ZPA, Anny, …), newest first.
   * The whole history since the start of the semester is kept; pass limit to cap it.
   */
  syncLog: Array<SyncLogEntry>;
  teacher?: Maybe<Teacher>;
  teachers: Array<Teacher>;
  todo?: Maybe<Todo>;
  /** How many todos carryOverTodos(fromSemester) would copy into the active semester. */
  todoCarryOverCandidates: Scalars['Int']['output'];
  /** All labels used in the semester, for autocompletion. */
  todoLabels: Array<Scalars['String']['output']>;
  /** Up to 20 link targets of a kind matching the query, for the link picker. */
  todoLinkSuggestions: Array<TodoLink>;
  /** The todos of the semester: open first, then by priority, due date and age. */
  todos: Array<Todo>;
  /**
   * Students that could not be assigned a real room in their slot during the last
   * room generation (the replacement for the old 'No Room' placeholder).
   */
  unplacedExams: Array<UnplacedExam>;
  /** All known users (the authorization allow-list). Admin view for managing who may log in. Requires role ADMIN. */
  users: Array<User>;
  /** Validate the current slot assignment of the pre-exams (unassigned, capacity, program overlaps). */
  validatePreplanAssignment: PreplanValidation;
  zpaAnCodes?: Maybe<Array<Maybe<AnCode>>>;
  zpaExam?: Maybe<ZpaExam>;
  zpaExams: Array<ZpaExam>;
  zpaExamsByType: Array<ZpaExamsForType>;
  zpaExamsNotToPlan: Array<ZpaExam>;
  zpaExamsPlaningStatusUnknown: Array<ZpaExam>;
  zpaExamsToPlanWithConstraints: Array<ZpaExamWithConstraints>;
  /**
   * What changed in the plan since an upload to the ZPA (default: the first recorded one):
   * exams with another time, exams added to or taken out of the plan and -- if that upload
   * carried rooms -- exams with other rooms. The current plan is taken as the upload would
   * send it now. Null when no upload is recorded yet.
   */
  zpaPlanChanges?: Maybe<ZpaPlanChanges>;
  /** The recorded plan uploads to the ZPA of the semester, newest first: the bases zpaPlanChanges can compare against. */
  zpaPlanUploads: Array<ZpaPlanUpload>;
  /**
   * The registrations the ZPA refused on the last upload of the registrations,
   * one entry per reason, with exam and student resolved.
   */
  zpaRegRejections: Array<ZpaRegRejection>;
  /**
   * What the upload of the registrations leaves out on purpose, computed from the
   * current data: registrations from Sammellisten of programs outside the FK07
   * (their students are not in the ZPA) and registrations listed twice.
   */
  zpaRegsNotSent: Array<ZpaRegNotSent>;
};


export type QueryAccessResolveLoginArgs = {
  email: Scalars['String']['input'];
};


export type QueryAllowedSlotsArgs = {
  ancode: Scalars['Int']['input'];
};


export type QueryAnnyBookingsArgs = {
  room?: InputMaybe<Scalars['String']['input']>;
};


export type QueryAssembledExamArgs = {
  ancode: Scalars['Int']['input'];
};


export type QueryAwkwardSlotsArgs = {
  ancode: Scalars['Int']['input'];
};


export type QueryConflictingAncodesArgs = {
  ancode: Scalars['Int']['input'];
};


export type QueryConnectedExamArgs = {
  ancode: Scalars['Int']['input'];
};


export type QueryConstraintForAncodeArgs = {
  ancode: Scalars['Int']['input'];
};


export type QueryEmailAttachmentsArgs = {
  kind: Scalars['String']['input'];
};


export type QueryExamTimeChangesArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryExamsAtArgs = {
  starttime: Scalars['Time']['input'];
};


export type QueryInquiryActivityArgs = {
  before?: InputMaybe<Scalars['Int']['input']>;
  first?: InputMaybe<Scalars['Int']['input']>;
  kind?: InputMaybe<InquiryKind>;
  semester?: InputMaybe<Scalars['String']['input']>;
  teacherID?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryInquirySubmissionsArgs = {
  kind: InquiryKind;
  onlyOpen?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryInvigilatorArgs = {
  room: Scalars['String']['input'];
  starttime: Scalars['Time']['input'];
};


export type QueryInvigilatorsForDayArgs = {
  date: Scalars['Time']['input'];
};


export type QueryJiraIssueArgs = {
  key: Scalars['String']['input'];
};


export type QueryJiraOpenIssuesArgs = {
  project?: InputMaybe<Scalars['String']['input']>;
};


export type QueryJiraOpenIssuesByRequestTypeArgs = {
  project?: InputMaybe<Scalars['String']['input']>;
};


export type QueryJiraOpenIssuesByTypeArgs = {
  project?: InputMaybe<Scalars['String']['input']>;
};


export type QueryJiraTransitionsArgs = {
  key: Scalars['String']['input'];
};


export type QueryJointZpaCandidatesArgs = {
  primussAncode: Scalars['Int']['input'];
  program: Scalars['String']['input'];
};


export type QueryMutationLogArgs = {
  ancode?: InputMaybe<Scalars['Int']['input']>;
  args?: InputMaybe<Array<ArgFilterInput>>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  since?: InputMaybe<Scalars['Time']['input']>;
  type?: InputMaybe<Scalars['String']['input']>;
  until?: InputMaybe<Scalars['Time']['input']>;
  user?: InputMaybe<Scalars['String']['input']>;
};


export type QueryNtaArgs = {
  mtknr: Scalars['String']['input'];
};


export type QueryOpenTodoCountsByLinkArgs = {
  kind: TodoLinkKind;
};


export type QueryPlanEntriesArgs = {
  ancodes: Array<Scalars['Int']['input']>;
};


export type QueryPlannedExamArgs = {
  ancode: Scalars['Int']['input'];
};


export type QueryPlannedRoomForStudentArgs = {
  ancode: Scalars['Int']['input'];
  mtknr: Scalars['String']['input'];
};


export type QueryPlannedRoomNamesAtArgs = {
  starttime: Scalars['Time']['input'];
};


export type QueryPlannedRoomsAtArgs = {
  starttime: Scalars['Time']['input'];
};


export type QueryPreExamsAtArgs = {
  starttime: Scalars['Time']['input'];
};


export type QueryPreplanBookingSuggestionsArgs = {
  keepAssigned?: Scalars['Boolean']['input'];
};


export type QueryPreplanExamArgs = {
  id: Scalars['Int']['input'];
};


export type QueryPreplanExamAncodeSuggestionsArgs = {
  id: Scalars['Int']['input'];
};


export type QueryPrimussExamArgs = {
  ancode: Scalars['Int']['input'];
  program: Scalars['String']['input'];
};


export type QueryPrimussExamsForAnCodeArgs = {
  ancode: Scalars['Int']['input'];
};


export type QueryRenderEmailTemplatePreviewArgs = {
  markdown: Scalars['String']['input'];
  name: Scalars['String']['input'];
};


export type QueryRoomsAtArgs = {
  starttime: Scalars['Time']['input'];
};


export type QueryRoomsWithFreeSeatsAtArgs = {
  starttime: Scalars['Time']['input'];
};


export type QueryRoomsWithInvigilationsAtArgs = {
  starttime: Scalars['Time']['input'];
};


export type QueryStudentByMtknrArgs = {
  mtknr: Scalars['String']['input'];
};


export type QueryStudentRegsForProgramArgs = {
  program: Scalars['String']['input'];
};


export type QueryStudentsByNameArgs = {
  regex: Scalars['String']['input'];
};


export type QuerySyncLogArgs = {
  limit?: InputMaybe<Scalars['Int']['input']>;
};


export type QueryTeacherArgs = {
  id: Scalars['Int']['input'];
};


export type QueryTeachersArgs = {
  fromZPA?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryTodoArgs = {
  id: Scalars['Int']['input'];
};


export type QueryTodoCarryOverCandidatesArgs = {
  fromSemester: Scalars['String']['input'];
};


export type QueryTodoLinkSuggestionsArgs = {
  kind: TodoLinkKind;
  query: Scalars['String']['input'];
};


export type QueryTodosArgs = {
  filter?: InputMaybe<TodoFilter>;
};


export type QueryZpaExamArgs = {
  ancode: Scalars['Int']['input'];
};


export type QueryZpaExamsArgs = {
  fromZPA?: InputMaybe<Scalars['Boolean']['input']>;
};


export type QueryZpaPlanChangesArgs = {
  uploadId?: InputMaybe<Scalars['Int']['input']>;
};

export type RegWithError = {
  __typename?: 'RegWithError';
  error: ZpaStudentRegError;
  registration: ZpaStudentReg;
};

/**
 * RegWithProgram is one student's registration for one exam in one study program — the
 * per-program projection of an exam's Ancodes: the external primussAncode plus the
 * internal zpaAncode (equal for FK07, different for MUC.DAI/external exams).
 */
export type RegWithProgram = {
  __typename?: 'RegWithProgram';
  primussAncode: Scalars['Int']['output'];
  program: Scalars['String']['output'];
  zpaAncode: Scalars['Int']['output'];
};

export type RegistrationCounts = {
  __typename?: 'RegistrationCounts';
  /**
   * Exams of other faculties to take into account: to-plan ZPA exams with
   * notPlannedByMe plus the exams of joint study programs planned by another faculty.
   */
  otherFkExams: Scalars['Int']['output'];
  /** Registrations on exams of other faculties that are to be taken into account. */
  otherFkRegistrations: Scalars['Int']['output'];
  /** ZPA exams selected for planning that we plan ourselves (no constraint notPlannedByMe). */
  ownExams: Scalars['Int']['output'];
  /** Registrations on our own exams. */
  ownRegistrations: Scalars['Int']['output'];
  /** Students with at least one registration on our own exams. */
  ownStudents: Scalars['Int']['output'];
  /** Students with at least one counted registration. */
  students: Scalars['Int']['output'];
  /** ownRegistrations + otherFkRegistrations. */
  totalRegistrations: Scalars['Int']['output'];
};

/** A login the server turned away recently (in memory, cleared on restart). */
export type RejectedLogin = {
  __typename?: 'RejectedLogin';
  at: Scalars['Time']['output'];
  count: Scalars['Int']['output'];
  email: Scalars['String']['output'];
};

/** How the server would resolve a login right now. */
export type ResolvedLogin = {
  __typename?: 'ResolvedLogin';
  actsFor: Array<Scalars['Int']['output']>;
  blocked: Scalars['Boolean']['output'];
  email: Scalars['String']['output'];
  /** Whether the login gets into the portal (with portal.enabled). */
  portalAccess: Scalars['Boolean']['output'];
  role?: Maybe<Role>;
  teachers: Array<Teacher>;
};

/**
 * A role governs what a logged-in user may do. A user has exactly one role; the roles
 * form a hierarchy ADMIN ⊇ PLANER ⊇ VIEWER:
 * - VIEWER: read-only (queries + validations, no mutations/data-changing subscriptions).
 * - PLANER: full planning access (everything VIEWER can, plus all data-changing ops).
 * - ADMIN:  everything PLANER can, plus user administration (setUser/removeUser).
 * The enum is intentionally extensible for finer-grained roles later.
 */
export enum Role {
  Admin = 'ADMIN',
  Planer = 'PLANER',
  Viewer = 'VIEWER'
}

/** Anzahl der Nutzer je Rolle. */
export type RoleCounts = {
  __typename?: 'RoleCounts';
  admin: Scalars['Int']['output'];
  planer: Scalars['Int']['output'];
  total: Scalars['Int']['output'];
  viewer: Scalars['Int']['output'];
};

export type Room = {
  __typename?: 'Room';
  /**
   * Id of the Anny resource this room is booked as (from the booking group
   * identifier, e.g. 109361). Bookings of that resource are mapped to this room.
   * Null = unknown; the room name is then only taken from the booking note.
   */
  annyResourceId?: Maybe<Scalars['String']['output']>;
  deactivated: Scalars['Boolean']['output'];
  exahm: Scalars['Boolean']['output'];
  handicap: Scalars['Boolean']['output'];
  /**
   * Optional summer heat override (higher = hotter). Null = derive from the
   * R-building floor in the name. Only used for own (non-booked) rooms.
   */
  hitzewert?: Maybe<Scalars['Int']['output']>;
  hmebSeats?: Maybe<Scalars['Int']['output']>;
  lab: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  /** needsRequest is derived: true when requestWith is not NONE. */
  needsRequest: Scalars['Boolean']['output'];
  placesWithSocket: Scalars['Boolean']['output'];
  /** Lower number = preferred when generating room requests (e.g. R1.006/R1.046 = 1, R1.049 = 2). */
  requestPriority: Scalars['Int']['output'];
  requestWith: RoomRequestType;
  seats: Scalars['Int']['output'];
  seb: Scalars['Boolean']['output'];
  sebSeats?: Maybe<Scalars['Int']['output']>;
};

export type RoomAndExam = {
  __typename?: 'RoomAndExam';
  exam: ZpaExam;
  room: PlannedRoom;
};

export type RoomConstraints = {
  __typename?: 'RoomConstraints';
  /** extra seats to reserve on top of the registered students (capacity buffer). */
  additionalSeats?: Maybe<Scalars['Int']['output']>;
  allowedRooms?: Maybe<Array<Scalars['String']['output']>>;
  comments?: Maybe<Scalars['String']['output']>;
  exahm: Scalars['Boolean']['output'];
  kdpJiraURL?: Maybe<Scalars['String']['output']>;
  lab: Scalars['Boolean']['output'];
  maxStudents?: Maybe<Scalars['Int']['output']>;
  placesWithSocket: Scalars['Boolean']['output'];
  /**
   * Trailing time (Nachlauf) in minutes the rooms stay occupied AFTER this exam ends, total
   * that REPLACES the default 15 min (null = default).
   */
  postExamMinutes?: Maybe<Scalars['Int']['output']>;
  /**
   * Lead time (Vorlauf) in minutes the rooms must be free BEFORE this exam starts, as a
   * total that REPLACES the default 15 min (null = default). Used for setup that exceeds the
   * ordinary turnaround, e.g. an EXaHM exam in the T-building.
   */
  preExamMinutes?: Maybe<Scalars['Int']['output']>;
  seb: Scalars['Boolean']['output'];
};

/**
 * When the room-plan generator applies the summer heat constraints (heat-floor soft + summer
 * cooldown hard). AUTO follows the semester (active only in summer/SS); SUMMER forces them on
 * (for testing); OFF disables them. Only own (non-booked) rooms are ever affected. Default AUTO.
 */
export enum RoomHeatConstraintMode {
  Auto = 'AUTO',
  Off = 'OFF',
  Summer = 'SUMMER'
}

/** One exam's use of a room in a slot. */
export type RoomInSlotUsage = {
  __typename?: 'RoomInSlotUsage';
  ancode: Scalars['Int']['output'];
  examer: Scalars['String']['output'];
  module: Scalars['String']['output'];
  studentCount: Scalars['Int']['output'];
};

export type RoomInput = {
  /**
   * Id of the Anny resource this room is booked as (from the booking group
   * identifier, e.g. 109361). Bookings of that resource are mapped to this room.
   * Null = unknown; the room name is then only taken from the booking note.
   */
  annyResourceId?: InputMaybe<Scalars['String']['input']>;
  exahm: Scalars['Boolean']['input'];
  handicap: Scalars['Boolean']['input'];
  /**
   * Optional summer heat override (higher = hotter). Null = derive from the
   * R-building floor in the name. Only used for own (non-booked) rooms.
   */
  hitzewert?: InputMaybe<Scalars['Int']['input']>;
  hmebSeats?: InputMaybe<Scalars['Int']['input']>;
  lab: Scalars['Boolean']['input'];
  name: Scalars['String']['input'];
  placesWithSocket: Scalars['Boolean']['input'];
  /** Lower number = preferred when generating room requests. Optional; defaults to 0 (irrelevant when requestWith is NONE). */
  requestPriority?: Scalars['Int']['input'];
  requestWith: RoomRequestType;
  seats: Scalars['Int']['input'];
  seb: Scalars['Boolean']['input'];
  sebSeats?: InputMaybe<Scalars['Int']['input']>;
};

/**
 * Structured outcome of a solver-based room-generation run (assignRoomsForExams),
 * delivered once on the final RESULT line (also for dryRun).
 */
export type RoomPlanReport = {
  __typename?: 'RoomPlanReport';
  cost: Scalars['Float']['output'];
  costByConstraint: Array<ConstraintCost>;
  exams: Scalars['Int']['output'];
  hardViolations: Array<Scalars['String']['output']>;
  iterations: Scalars['Int']['output'];
  placedSeats: Scalars['Int']['output'];
  /** distinct rooms used. */
  rooms: Scalars['Int']['output'];
  /** the seed used — pass it back to reproduce this exact plan. */
  seed: Scalars['Int']['output'];
  stoppedEarly: Scalars['Boolean']['output'];
  /** exams with students that got no room (grouped). */
  unplacedExams: Array<UnplacedExam>;
  unplacedSeats: Scalars['Int']['output'];
  written: Scalars['Boolean']['output'];
};

export type RoomRequest = {
  __typename?: 'RoomRequest';
  active: Scalars['Boolean']['output'];
  approved: Scalars['Boolean']['output'];
  from: Scalars['Time']['output'];
  room: Scalars['String']['output'];
  /** Whether the last mail asked for the room (false: cancelled in an earlier mail; null: never mailed). */
  sentActive?: Maybe<Scalars['Boolean']['output']>;
  /** Time range the building management was last told about (null: never mailed). */
  sentFrom?: Maybe<Scalars['Time']['output']>;
  sentUntil?: Maybe<Scalars['Time']['output']>;
  /** Absolute start time of the exam the room is requested for. */
  starttime: Scalars['Time']['output'];
  until: Scalars['Time']['output'];
};

/**
 * RoomRequestChanges is what a follow-up mail to the building management would contain:
 * the differences between the room requests and what the earlier mails said.
 */
export type RoomRequestChanges = {
  __typename?: 'RoomRequestChanges';
  /** Active requests the building management has not been asked for (or that were cancelled before). */
  added: Array<RoomRequest>;
  /** Inactive requests the building management was asked for. */
  cancelled: Array<RoomRequest>;
  /** Active requests whose time range differs from the mailed one (sentFrom/sentUntil = old). */
  changed: Array<RoomRequest>;
};

/**
 * RoomRequestPreview is one entry of the dry-run room-request generation: a
 * management room that would be requested for an exam in a slot. It carries the
 * triggering exam and the other (simultaneous) exams in that slot so the result can
 * be eyeballed in the GUI. The preview is read-only and changes nothing.
 */
export type RoomRequestPreview = {
  __typename?: 'RoomRequestPreview';
  exam: PlannedExam;
  /** The window reaches past the slot end (exam or its NTAs in this room are too long) and collides with the next slot. */
  exceedsSlot: Scalars['Boolean']['output'];
  from: Scalars['Time']['output'];
  room: Scalars['String']['output'];
  seats: Scalars['Int']['output'];
  simultaneousExams: Array<PlannedExam>;
  /** Absolute start time of the exam the room would be requested for. */
  starttime: Scalars['Time']['output'];
  students: Scalars['Int']['output'];
  until: Scalars['Time']['output'];
};

/**
 * RoomRequestTimeChange is one existing room request whose time range the current rule
 * (Vorlauf, slot end, NTAs in the room) would enlarge. Windows are only ever enlarged, so
 * manual extensions are kept; an approved request loses its approval.
 */
export type RoomRequestTimeChange = {
  __typename?: 'RoomRequestTimeChange';
  /**
   * Ancode of the exam the window was computed for; null if the request matches no
   * generated one (window of the slot's longest exam).
   */
  ancode?: Maybe<Scalars['Int']['output']>;
  approved: Scalars['Boolean']['output'];
  /** The new window reaches past the slot end and collides with the next slot. */
  exceedsSlot: Scalars['Boolean']['output'];
  from: Scalars['Time']['output'];
  newFrom: Scalars['Time']['output'];
  newUntil: Scalars['Time']['output'];
  room: Scalars['String']['output'];
  starttime: Scalars['Time']['output'];
  until: Scalars['Time']['output'];
};

/**
 * RoomRequestType says how a room that needs requesting must be requested:
 * NONE = no request needed, ANNY = via the Anny website (T-building), MANAGEMENT =
 * via the building management (Gebäudemanagement).
 */
export enum RoomRequestType {
  Anny = 'ANNY',
  Management = 'MANAGEMENT',
  None = 'NONE'
}

/** A room allowed in a slot, with its free seats and the exams already using it. */
export type RoomWithFreeSeats = {
  __typename?: 'RoomWithFreeSeats';
  exahm: Scalars['Boolean']['output'];
  freeSeats: Scalars['Int']['output'];
  /** handicap = true: NTA room, only for NTAs (not for normal students / non-NTA reserve). */
  handicap: Scalars['Boolean']['output'];
  lab: Scalars['Boolean']['output'];
  roomName: Scalars['String']['output'];
  seats: Scalars['Int']['output'];
  seb: Scalars['Boolean']['output'];
  /** The exams already using this room in the slot (empty if the room is still free). */
  usedBy: Array<RoomInSlotUsage>;
  usedSeats: Scalars['Int']['output'];
};

export type RoomWithInvigilator = {
  __typename?: 'RoomWithInvigilator';
  invigilator?: Maybe<Teacher>;
  maxDuration: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  /** true if the invigilation for this room in this slot is pre-planned (fixed). */
  prePlanned: Scalars['Boolean']['output'];
  /** true if an exam in this room requires the assigned invigilator (Constraints.requiredInvigilators). */
  required: Scalars['Boolean']['output'];
  roomAndExams: Array<RoomAndExam>;
  studentCount: Scalars['Int']['output'];
};

export type RoomsForSlot = {
  __typename?: 'RoomsForSlot';
  rooms: Array<Room>;
  starttime: Scalars['Time']['output'];
};

export type SaveSemesterConfigResult = {
  __typename?: 'SaveSemesterConfigResult';
  ok: Scalars['Boolean']['output'];
  /** Non-fatal warnings, e.g. changes that may invalidate an existing plan. */
  warnings: Array<Scalars['String']['output']>;
};

/** Zustand der beiden serverinternen Zeitpläne (nächtlicher Auto-Sync, täglicher Admin-Digest). */
export type SchedulerStatus = {
  __typename?: 'SchedulerStatus';
  /** Ob der tägliche Admin-Digest aktiviert ist (scheduler.adminmail.enabled). */
  adminMailEnabled: Scalars['Boolean']['output'];
  /** Geplante Uhrzeit des Admin-Digests (HH:MM, lokal). */
  adminMailTime: Scalars['String']['output'];
  /** Ob der nächtliche Auto-Sync aktiviert ist (scheduler.enabled). */
  autoSyncEnabled: Scalars['Boolean']['output'];
  /** Geplante Uhrzeit des Auto-Syncs (HH:MM, lokal). */
  autoSyncTime: Scalars['String']['output'];
  /** Ende des letzten Auto-Sync-Laufs; null wenn nie gelaufen. */
  lastFinished?: Maybe<Scalars['Time']['output']>;
  /** Beginn des letzten Auto-Sync-Laufs; null wenn nie gelaufen. */
  lastFireAt?: Maybe<Scalars['Time']['output']>;
  /** Semester, das der letzte Lauf abgeglichen hat. */
  lastSemester: Scalars['String']['output'];
  /** Ergebnis des letzten Laufs: ok | errors | skipped | panic (leer wenn nie gelaufen). */
  lastStatus: Scalars['String']['output'];
  /** Anzahl der im letzten Lauf gefundenen Änderungen. */
  lastTotalChanges: Scalars['Int']['output'];
  /** Auslöser des letzten Laufs: nightly | catchup | manual (leer wenn nie gelaufen). */
  lastTrigger: Scalars['String']['output'];
  /** Ob der Auto-Sync noch nie gelaufen ist (kein persistierter Zustand). */
  neverRan: Scalars['Boolean']['output'];
};

export type Semester = {
  __typename?: 'Semester';
  /** false for semesters that cannot be used with this code (no semester config). */
  compatible: Scalars['Boolean']['output'];
  /**
   * the semester, e.g. '2026-SS'. There is no second, logical semester next to it
   * any more: the form external systems use ('2026 SS') is this one with the dash replaced.
   */
  id: Scalars['String']['output'];
  /** true when the semester is protected: it can be selected, but all mutations fail. */
  readOnly: Scalars['Boolean']['output'];
  /** data schema version of the semester's rows (null when unknown/never stamped). */
  schemaVersion?: Maybe<Scalars['Int']['output']>;
};

export type SemesterConfig = {
  __typename?: 'SemesterConfig';
  /** Effective end-to-start travel buffer (minutes) between a student's two exams at different campuses. */
  crossCampusGapMinutes: Scalars['Int']['output'];
  days: Array<ExamDay>;
  emails: Emails;
  /** Effective travel/break buffer (minutes) between a student's consecutive exams. */
  examGapMinutes: Scalars['Int']['output'];
  forbiddenSlots?: Maybe<Array<Slot>>;
  from: Scalars['Time']['output'];
  /** Reserved start times per joint study program (echo of the raw config). */
  jointProgramAllowedTimes?: Maybe<Array<JointProgramTimes>>;
  /** Reserved grid slots per joint study program (derived from jointProgramAllowedTimes). */
  jointProgramSlots: Array<JointProgramSlots>;
  /** Effective max students examined at the same start time (0 = no limit). */
  maxSeatsPerSlot: Scalars['Int']['output'];
  /** Effective "too close" threshold (minutes, same day) for a student's two exams. */
  notTooCloseMinutes: Scalars['Int']['output'];
  slots: Array<Slot>;
  starttimes: Array<Starttime>;
  /** Effective turnaround (minutes) between two uses of a room / between two invigilations. */
  timelagMin: Scalars['Int']['output'];
  until: Scalars['Time']['output'];
};

/**
 * SemesterConfigInput is the raw, editable per-semester configuration — the values
 * that used to live in <semester>.yaml. The derived SemesterConfig is computed from
 * it.
 */
export type SemesterConfigInput = {
  __typename?: 'SemesterConfigInput';
  /**
   * End-to-start travel buffer (minutes) a student needs between two exams at
   * DIFFERENT campuses (null = default 120). Applied as a hard separation whenever
   * the two exams' locations differ.
   */
  crossCampusGapMinutes?: Maybe<Scalars['Int']['output']>;
  emails: Emails;
  /** Travel/break buffer (minutes) a student needs between two consecutive exams (null = default). */
  examGapMinutes?: Maybe<Scalars['Int']['output']>;
  forbiddenDays?: Maybe<Array<Scalars['Time']['output']>>;
  /** Start of the planning period; day 1 = from. Exams of other faculties may lie earlier (no check). */
  from: Scalars['Time']['output'];
  /** Absolute start times reserved per joint study program (one entry per program, e.g. DE/GS/ID). */
  jointProgramAllowedTimes?: Maybe<Array<JointProgramTimes>>;
  /**
   * Max students examined at the same start time (configurable per-time capacity
   * for the Terminplan solver; null/0 = no limit).
   */
  maxSeatsPerSlot?: Maybe<Scalars['Int']['output']>;
  /** Two exams of a student closer than this (minutes, same day) are flagged as "too close" (null = default 120). */
  notTooCloseMinutes?: Maybe<Scalars['Int']['output']>;
  /** Allowed daily exam start times as "HH:MM". */
  startTimes: Array<Scalars['String']['output']>;
  /** Minimum turnaround (minutes) between two uses of a room / between two invigilations (null = default). */
  timelagMin?: Maybe<Scalars['Int']['output']>;
  until: Scalars['Time']['output'];
};

export type SemesterConfigInputData = {
  /**
   * End-to-start travel buffer (minutes) a student needs between two exams at
   * DIFFERENT campuses (null = default 120). Applied as a hard separation whenever
   * the two exams' locations differ.
   */
  crossCampusGapMinutes?: InputMaybe<Scalars['Int']['input']>;
  emails: EmailsInput;
  /** Travel/break buffer (minutes) a student needs between two consecutive exams (null = default). */
  examGapMinutes?: InputMaybe<Scalars['Int']['input']>;
  forbiddenDays?: InputMaybe<Array<Scalars['Time']['input']>>;
  from: Scalars['Time']['input'];
  /** Absolute start times reserved per joint study program (one entry per program, e.g. DE/GS/ID). */
  jointProgramAllowedTimes?: InputMaybe<Array<JointProgramTimesInput>>;
  /**
   * Max students examined at the same start time (configurable per-time capacity
   * for the Terminplan solver; null/0 = no limit).
   */
  maxSeatsPerSlot?: InputMaybe<Scalars['Int']['input']>;
  /** Two exams of a student closer than this (minutes, same day) are flagged as "too close" (null = default 120). */
  notTooCloseMinutes?: InputMaybe<Scalars['Int']['input']>;
  startTimes: Array<Scalars['String']['input']>;
  /** Minimum turnaround (minutes) between two uses of a room / between two invigilations (null = default). */
  timelagMin?: InputMaybe<Scalars['Int']['input']>;
  until: Scalars['Time']['input'];
};

export type ServerInfo = {
  __typename?: 'ServerInfo';
  /** Who built the binary ("unknown" if not set). */
  builtBy: Scalars['String']['output'];
  /** Git commit the binary was built from ("none" if unknown). */
  commit: Scalars['String']['output'];
  /** Build date ("unknown" if not set). */
  date: Scalars['String']['output'];
  /** The database host:port the server is connected to (credentials redacted). */
  dbHost: Scalars['String']['output'];
  /**
   * Link to the GitHub release for this version, or null for dev/unreleased
   * builds where no matching release exists.
   */
  releaseURL?: Maybe<Scalars['String']['output']>;
  /** plexams.go build version, e.g. "1.99.0" or "dev" for local builds. */
  version: Scalars['String']['output'];
};

export type Slot = {
  __typename?: 'Slot';
  starttime: Scalars['Time']['output'];
};

/**
 * How strictly the start-time window is enforced. HARD (default): a hard domain restriction —
 * a non-exempt exam is never placed outside its window; one that fits nowhere is left UNPLACED
 * with a clear reason (the rest of the plan is still written). SOFT: a strong penalty instead —
 * the exam may be placed outside the window (deliberate emergency deviation) but is reported as
 * a violation. EXaHM/SEB exams (booked T-building rooms) are exempt in both cases.
 */
export enum SlotTimeConstraintEnforcement {
  Hard = 'HARD',
  Soft = 'SOFT'
}

/**
 * When the exam-schedule generator (Terminplan) applies the start-time window constraint, and
 * which way. AUTO follows the semester (winter → exams must not start before the morning limit,
 * e.g. 10:00; summer → exams must not start after the afternoon limit, e.g. 14:00, because the
 * non-climatised rooms get too hot); WINTER/SUMMER force one variant (for testing); OFF disables
 * it. Booked, climate-controlled T-building rooms (EXaHM/SEB) are always exempt. Default AUTO.
 */
export enum SlotTimeConstraintMode {
  Auto = 'AUTO',
  Off = 'OFF',
  Summer = 'SUMMER',
  Winter = 'WINTER'
}

export type SoftCostItem = {
  __typename?: 'SoftCostItem';
  cost: Scalars['Float']['output'];
  name: Scalars['String']['output'];
  /** German label of the rule, for display (name is the stable key). */
  title?: Maybe<Scalars['String']['output']>;
};

/** SoftCostReport: the weighted soft-constraint penalty score (lower is better). */
export type SoftCostReport = {
  __typename?: 'SoftCostReport';
  breakdown: Array<SoftCostItem>;
  total: Scalars['Float']['output'];
};

export type SpecialInterest = {
  __typename?: 'SpecialInterest';
  ancodes: Array<Scalars['Int']['output']>;
  /** output file name for the generated PDF. */
  filename: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type SpecialInterestInput = {
  ancodes: Array<Scalars['Int']['input']>;
  filename: Scalars['String']['input'];
  name: Scalars['String']['input'];
};

/** A named distribution bucket with an absolute count and a percentage share. */
export type SpreadBucket = {
  __typename?: 'SpreadBucket';
  count: Scalars['Int']['output'];
  /** Stable machine key: OVERLAP | SAME_DAY | ADJACENT | ONE_FREE | TWO_FREE | THREE_PLUS_FREE. */
  key: Scalars['String']['output'];
  label: Scalars['String']['output'];
  share: Scalars['Float']['output'];
};

export type Starttime = {
  __typename?: 'Starttime';
  start: Scalars['String']['output'];
};

export type Student = {
  __typename?: 'Student';
  group: Scalars['String']['output'];
  mtknr: Scalars['String']['output'];
  name: Scalars['String']['output'];
  nta?: Maybe<Nta>;
  program: Scalars['String']['output'];
  regsWithProgram: Array<RegWithProgram>;
  /** internal ZPA ancodes the student is registered for (the conflict/plan key) */
  zpaAncodes: Array<Scalars['Int']['output']>;
  zpaStudent?: Maybe<ZpaStudent>;
};

/** StudentConflictDecision is a stored explicit decision for one student's conflict pair. */
export type StudentConflictDecision = {
  __typename?: 'StudentConflictDecision';
  ancode1: Scalars['Int']['output'];
  ancode2: Scalars['Int']['output'];
  decision: ConflictDecision;
  mtknr: Scalars['String']['output'];
};

export type StudentReg = {
  __typename?: 'StudentReg';
  group: Scalars['String']['output'];
  mtknr: Scalars['String']['output'];
  name: Scalars['String']['output'];
  presence: Scalars['String']['output'];
  /** Primuss ancode (per-program namespace); == the ZPA ancode only for FK07 exams */
  primussAncode: Scalars['Int']['output'];
  program: Scalars['String']['output'];
};

export type StudentRegsPerAncode = {
  __typename?: 'StudentRegsPerAncode';
  ancode: Scalars['Int']['output'];
  perProgram: Array<StudentRegsPerAncodeAndProgram>;
};

export type StudentRegsPerAncodeAndProgram = {
  __typename?: 'StudentRegsPerAncodeAndProgram';
  /** external (Primuss/MUC.DAI) ancode of the exam in this program; == zpaAncode for FK07 */
  primussAncode: Scalars['Int']['output'];
  program: Scalars['String']['output'];
  studentRegs: Array<StudentReg>;
  /** internal ZPA ancode of the exam */
  zpaAncode: Scalars['Int']['output'];
};

export type StudentRegsPerStudent = {
  __typename?: 'StudentRegsPerStudent';
  ancodes: Array<Scalars['Int']['output']>;
  student: Student;
};

export type StudentRegsState = {
  __typename?: 'StudentRegsState';
  /** when they were last marked stale or (re)generated. */
  changedAt?: Maybe<Scalars['Time']['output']>;
  dirty: Scalars['Boolean']['output'];
  /** the operation that last marked them stale (mutation/subscription name). */
  reason?: Maybe<Scalars['String']['output']>;
};

/** A study program (Studiengang), e.g. IF / DE / GN. */
export type StudyProgram = {
  __typename?: 'StudyProgram';
  active: Scalars['Boolean']['output'];
  /** Origin/grouping: fk07 | joint | misc. */
  category: Scalars['String']['output'];
  /** e.g. Bachelor / Master. */
  degree?: Maybe<Scalars['String']['output']>;
  /**
   * Base ancode for external (e.g. joint-program) exams of this program: the local
   * ZPA ancode is externalExamsBase + primussAncode. Only for externally imported
   * programs (joint/misc).
   */
  externalExamsBase?: Maybe<Scalars['Int']['output']>;
  /**
   * The joint Studienfakultät this program belongs to (e.g. "MUC.DAI" |
   * "MUC.HEALTH"). Set exactly for category "joint" programs.
   */
  jointFaculty?: Maybe<Scalars['String']['output']>;
  name: Scalars['String']['output'];
  /** A retired fk07 program counts as an "old program" (no longer planned). */
  retired: Scalars['Boolean']['output'];
  /** Kürzel, e.g. IF (unique key). Carries the degree only where two programs share the letters, e.g. DC / DC-M. */
  shortname: Scalars['String']['output'];
  /**
   * The code of this program in ZPA, i.e. the prefix of its ZPA study groups (DC for
   * DC5, DC-M for DC-M1). Empty means: the same as shortname.
   */
  zpaCode?: Maybe<Scalars['String']['output']>;
};

export type StudyProgramInput = {
  active: Scalars['Boolean']['input'];
  category: Scalars['String']['input'];
  degree?: InputMaybe<Scalars['String']['input']>;
  externalExamsBase?: InputMaybe<Scalars['Int']['input']>;
  jointFaculty?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  retired: Scalars['Boolean']['input'];
  shortname: Scalars['String']['input'];
  zpaCode?: InputMaybe<Scalars['String']['input']>;
};

export type Subscription = {
  __typename?: 'Subscription';
  /**
   * assignInvigilations runs the automatic invigilation planning and streams its
   * output line by line (terminal style). With dryRun the optimizer only reports;
   * nothing is written to the database. seed and iterations override the config
   * defaults (0/null = keep config/default). The stream ends with a DONE line.
   */
  assignInvigilations: LogLine;
  /**
   * Assign rooms to all exams with the constraint solver (simulated annealing) and stream the
   * output line by line. The allowed rooms per slot are computed live from the current
   * rooms/requests/bookings. With dryRun nothing is written; the final RESULT line carries the
   * structured roomReport either way. seed and iterations override the defaults (0/null = keep
   * default). With keepAssigned the current plan is used as the warm start (minimal churn).
   */
  assignRoomsForExams: LogLine;
  /**
   * generateExamRoomsPhase runs phase A: it schedules ONLY the EXaHM/SEB exams into the
   * booked T-building slots, maximizing room usage, and streams its output line by line.
   * With dryRun nothing is written. After a satisfactory run, fixExamRoomsPhase freezes
   * the result so the regular generateExamSchedule (phase B) leaves those exams untouched.
   */
  generateExamRoomsPhase: LogLine;
  /**
   * generateExamSchedule runs the automatic exam-schedule (Terminplan) generation and
   * streams its terminal-style output line by line. With dryRun nothing is written; the
   * final RESULT line carries the structured examReport either way. A non-dry-run write
   * is refused while the plan is gated (draft sent / published). With keepAssigned the
   * current plan is used as the warm start (only improve, minimal churn) instead of
   * building a fresh assignment from scratch.
   */
  generateExamSchedule: LogLine;
  /** Fetch the room bookings from anny.eu and store them (used for the EXaHM room slots). Streams its output. */
  importAnnyBookings: LogLine;
  /** Fetch exams from ZPA and cache them. */
  importExamsFromZPA: LogLine;
  /** Fetch invigilator requirements from ZPA and cache them. */
  importInvigilatorRequirementsFromZPA: LogLine;
  /** Fetch the ZPA infos of students with registrations and cache them. */
  importStudentsFromZPA: LogLine;
  /** Fetch teachers from ZPA and cache them. */
  importTeachersFromZPA: LogLine;
  /**
   * Sendet den Admin-Digest sofort (statt zur geplanten Zeit) und streamt den Fortschritt.
   * dryRun=true schickt die Vorschau an die Testadresse (smtp.testmail) statt an die Admins.
   * Erfordert Rolle ADMIN. Endet mit DONE.
   */
  sendAdminDigestNow: LogLine;
  /** Send the cover-page email to a single examer. */
  sendEmailCoverPage: LogLine;
  /** Send cover-page emails to all examers with exams planned by me. */
  sendEmailCoverPages: LogLine;
  /**
   * Announce the draft plan to the examers and send it to the Fachschaft. feedbackDate is
   * the deadline for feedback both mails name; null means defaultEmailFeedbackDate.
   */
  sendEmailDraft: LogLine;
  sendEmailExaHM: LogLine;
  /** Ask the main examer of one exam about a deviation between aids and EXaHM/SEB marking. Repeatable. */
  sendEmailExamMeansInquiry: LogLine;
  /**
   * Send the consolidated exam-planning info email to the selected examers (teacherIDs;
   * null/empty = all candidates from examPlanningMailRecipients). Per examer: the exams I
   * plan with their constraints (no slot/date) and a Jira link for (further) constraints,
   * or — for FK07 examers I plan nothing for — a note that I plan none of their exams.
   */
  sendEmailExamPlanningInfo: LogLine;
  /**
   * Ask the examers to enter their invigilation requirements in ZPA by feedbackDate;
   * null means defaultEmailFeedbackDate.
   */
  sendEmailInvigilations: LogLine;
  sendEmailInvigilationsMissing: LogLine;
  /**
   * Send the secretariat a short note that the invigilation planning is finished,
   * everything is in ZPA and the plan may be posted. Send after publishing the
   * invigilation plan.
   */
  sendEmailInvigilationsSecretariat: LogLine;
  /**
   * Send the KDP the overview of the EXaHM/SEB room planning (by day/time and
   * room, with per-exam seat counts and a room-oriented CSV attachment). Send
   * after publishing the room plan.
   */
  sendEmailKdpExahm: LogLine;
  /**
   * Send the Lehrbeauftragten-Beauftragte:r (lbaba) an overview of all repeat
   * exams of LBAs I planned (dates and invigilations only).
   */
  sendEmailLbaRepeaters: LogLine;
  /** Email all NTAs their planned rooms after room planning. */
  sendEmailNTAPlanned: LogLine;
  /** Email NTAs with a claim to a room of their own (mtknr, or "all"). */
  sendEmailNTARoomAlone: LogLine;
  /** Inform the examers about a new NTA (by Matrikelnummer). */
  sendEmailNewNTA: LogLine;
  /** Send the primuss-data email for a single exam (by ZPA ancode). updated marks it as an update. */
  sendEmailPrimussData: LogLine;
  /** Send the primuss-data email to every examer with exams planned by me. */
  sendEmailPrimussDataAll: LogLine;
  /** Send primuss data for an exam not planned by us to a single address. */
  sendEmailPrimussDataUnplanned: LogLine;
  sendEmailPublishedExams: LogLine;
  /** Send an individual published-invigilations email (with the personal plan PNG) to each invigilator. */
  sendEmailPublishedInvigilations: LogLine;
  sendEmailPublishedRooms: LogLine;
  /** Follow-up mail to the building management with only the changes since the earlier mails (roomRequestChanges). */
  sendEmailRoomRequestChanges: LogLine;
  /** Send the request for the active building-management rooms to the Gebäudemanagement. */
  sendEmailRoomRequests: LogLine;
  /**
   * Send the secretariat the room occupancy (per non-request room, when it is used
   * by an exam; overlapping NTA times merged) with a request to check it against
   * ZPA. Send before publishing the room plan.
   */
  sendEmailRoomsSecretariat: LogLine;
  /**
   * Run the nightly auto-sync now: pull ZPA (exams/teachers/invigilator
   * requirements) and Anny bookings, record the diff and mail it. Streams
   * progress; ends with DONE.
   */
  triggerScheduledSync: LogLine;
  /** Upload the planned exams to ZPA without rooms or invigilators (dryRun = build only, do not post). */
  uploadExamsToZPA: LogLine;
  /** Upload the planned exams to ZPA including planned rooms and invigilators. */
  uploadExamsWithInvigilatorsToZPA: LogLine;
  /** Upload the planned exams to ZPA including planned rooms. */
  uploadExamsWithRoomsToZPA: LogLine;
  /** Upload the student registrations to ZPA. */
  uploadStudentRegsToZPA: LogLine;
  validateConflicts: LogLine;
  validateConstraints: LogLine;
  validateDBConstraints: LogLine;
  validateDBNtas: LogLine;
  validateDBPlanEntries: LogLine;
  validateDBReferences: LogLine;
  validateDBRooms: LogLine;
  validateInvigilationConstraints: LogLine;
  validateInvigilationDuplicates: LogLine;
  validateInvigilationsTimeDistance: LogLine;
  validateInvigilatorRequirements: LogLine;
  validateInvigilatorSlots: LogLine;
  validateRoomsBlocked: LogLine;
  validateRoomsEnoughSeats: LogLine;
  validateRoomsNeedRequest: LogLine;
  validateRoomsPerExam: LogLine;
  validateRoomsPerSlot: LogLine;
  validateRoomsTimeDistance: LogLine;
  /**
   * validateSemesterTimes checks the generated Terminplan against the semester start-time
   * window (winter: not before slotTimeWinterEarliest; summer: not after slotTimeSummerLatest).
   * Our own non-exempt exams outside the window are graded by the configured enforcement
   * (HARD → error, SOFT → warning); EXaHM/SEB (climate-controlled T-Bau) placements outside
   * the window are reported as INFO only.
   */
  validateSemesterTimes: LogLine;
  validateStudentRegs: LogLine;
  validateZPADateTimes: LogLine;
  validateZPAInvigilators: LogLine;
  validateZPARooms: LogLine;
};


export type SubscriptionAssignInvigilationsArgs = {
  dryRun: Scalars['Boolean']['input'];
  iterations?: InputMaybe<Scalars['Int']['input']>;
  seed?: InputMaybe<Scalars['Int']['input']>;
};


export type SubscriptionAssignRoomsForExamsArgs = {
  dryRun?: Scalars['Boolean']['input'];
  iterations?: InputMaybe<Scalars['Int']['input']>;
  keepAssigned?: InputMaybe<Scalars['Boolean']['input']>;
  seed?: InputMaybe<Scalars['Int']['input']>;
};


export type SubscriptionGenerateExamRoomsPhaseArgs = {
  dryRun: Scalars['Boolean']['input'];
  iterations?: InputMaybe<Scalars['Int']['input']>;
  seed?: InputMaybe<Scalars['Int']['input']>;
};


export type SubscriptionGenerateExamScheduleArgs = {
  dryRun: Scalars['Boolean']['input'];
  ignoreRatings?: InputMaybe<Scalars['Boolean']['input']>;
  iterations?: InputMaybe<Scalars['Int']['input']>;
  keepAssigned?: InputMaybe<Scalars['Boolean']['input']>;
  seed?: InputMaybe<Scalars['Int']['input']>;
};


export type SubscriptionSendAdminDigestNowArgs = {
  dryRun: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailCoverPageArgs = {
  run: Scalars['Boolean']['input'];
  teacherID: Scalars['Int']['input'];
};


export type SubscriptionSendEmailCoverPagesArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailDraftArgs = {
  feedbackDate?: InputMaybe<Scalars['Time']['input']>;
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailExaHmArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailExamMeansInquiryArgs = {
  ancode: Scalars['Int']['input'];
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailExamPlanningInfoArgs = {
  run: Scalars['Boolean']['input'];
  teacherIDs?: InputMaybe<Array<Scalars['Int']['input']>>;
};


export type SubscriptionSendEmailInvigilationsArgs = {
  feedbackDate?: InputMaybe<Scalars['Time']['input']>;
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailInvigilationsMissingArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailInvigilationsSecretariatArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailKdpExahmArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailLbaRepeatersArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailNtaPlannedArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailNtaRoomAloneArgs = {
  mtknr: Scalars['String']['input'];
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailNewNtaArgs = {
  mtknr: Scalars['String']['input'];
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailPrimussDataArgs = {
  ancode: Scalars['Int']['input'];
  run: Scalars['Boolean']['input'];
  updated: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailPrimussDataAllArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailPrimussDataUnplannedArgs = {
  ancode: Scalars['Int']['input'];
  email: Scalars['String']['input'];
  program: Scalars['String']['input'];
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailPublishedExamsArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailPublishedInvigilationsArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailPublishedRoomsArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailRoomRequestChangesArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailRoomRequestsArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionSendEmailRoomsSecretariatArgs = {
  run: Scalars['Boolean']['input'];
};


export type SubscriptionUploadExamsToZpaArgs = {
  dryRun: Scalars['Boolean']['input'];
};


export type SubscriptionUploadExamsWithInvigilatorsToZpaArgs = {
  dryRun: Scalars['Boolean']['input'];
};


export type SubscriptionUploadExamsWithRoomsToZpaArgs = {
  dryRun: Scalars['Boolean']['input'];
};


export type SubscriptionValidateConflictsArgs = {
  ancode: Scalars['Int']['input'];
  onlyPlannedByMe: Scalars['Boolean']['input'];
};

export type SyncChangeEntry = {
  __typename?: 'SyncChangeEntry';
  /** set only for changed entries */
  fields?: Maybe<Array<SyncFieldChange>>;
  name: Scalars['String']['output'];
  /** added | removed | changed */
  type: Scalars['String']['output'];
};

export type SyncFieldChange = {
  __typename?: 'SyncFieldChange';
  field: Scalars['String']['output'];
  new: Scalars['String']['output'];
  old: Scalars['String']['output'];
};

/**
 * SyncLogEntry records one external transfer (import from / upload to ZPA, Anny, …).
 * For imports it also carries the diff against the DB state right before it.
 */
export type SyncLogEntry = {
  __typename?: 'SyncLogEntry';
  added: Scalars['Int']['output'];
  changed: Scalars['Int']['output'];
  /** import | upload */
  direction: Scalars['String']['output'];
  /** per-entry detail (imports only) */
  entries?: Maybe<Array<SyncChangeEntry>>;
  /** human-readable label */
  label: Scalars['String']['output'];
  ok: Scalars['Boolean']['output'];
  /** stable key, e.g. zpa-import-exams, zpa-upload-plan-exams-rooms, anny-import-bookings */
  operation: Scalars['String']['output'];
  removed: Scalars['Int']['output'];
  summary: Scalars['String']['output'];
  /** ZPA | Anny | … */
  system: Scalars['String']['output'];
  time: Scalars['Time']['output'];
};

export type Teacher = {
  __typename?: 'Teacher';
  email: Scalars['String']['output'];
  fk: Scalars['String']['output'];
  fullname: Scalars['String']['output'];
  id: Scalars['Int']['output'];
  isActive: Scalars['Boolean']['output'];
  isLBA: Scalars['Boolean']['output'];
  isProf: Scalars['Boolean']['output'];
  isProfHC: Scalars['Boolean']['output'];
  isStaff: Scalars['Boolean']['output'];
  lastSemester: Scalars['String']['output'];
  shortname: Scalars['String']['output'];
};

export type Todo = {
  __typename?: 'Todo';
  /** The semester this todo was carried over from, if any. */
  carriedFromSemester?: Maybe<Scalars['String']['output']>;
  commentCount: Scalars['Int']['output'];
  comments: Array<TodoComment>;
  createdAt: Scalars['Time']['output'];
  createdBy: Scalars['String']['output'];
  createdByName: Scalars['String']['output'];
  description: Scalars['String']['output'];
  done: Scalars['Boolean']['output'];
  doneAt?: Maybe<Scalars['Time']['output']>;
  doneBy?: Maybe<Scalars['String']['output']>;
  doneByName?: Maybe<Scalars['String']['output']>;
  /** ISO date (YYYY-MM-DD). */
  dueDate?: Maybe<Scalars['String']['output']>;
  id: Scalars['Int']['output'];
  labels: Array<Scalars['String']['output']>;
  links: Array<TodoLink>;
  priority: TodoPriority;
  /** Comes back (open) in every following semester on carry-over. */
  recurring: Scalars['Boolean']['output'];
  title: Scalars['String']['output'];
  updatedAt: Scalars['Time']['output'];
};

export type TodoComment = {
  __typename?: 'TodoComment';
  /** Email of the author. */
  author: Scalars['String']['output'];
  authorName: Scalars['String']['output'];
  body: Scalars['String']['output'];
  createdAt: Scalars['Time']['output'];
  editedAt?: Maybe<Scalars['Time']['output']>;
  id: Scalars['Int']['output'];
  todoId: Scalars['Int']['output'];
};

export type TodoFilter = {
  /** true = done only, false = open only, null = all. */
  done?: InputMaybe<Scalars['Boolean']['input']>;
  label?: InputMaybe<Scalars['String']['input']>;
  link?: InputMaybe<TodoLinkInput>;
};

export type TodoInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  /** ISO date (YYYY-MM-DD); null or empty = no due date. */
  dueDate?: InputMaybe<Scalars['String']['input']>;
  labels?: InputMaybe<Array<Scalars['String']['input']>>;
  /** On create: the initial links. On update: replaces all links when given. */
  links?: InputMaybe<Array<TodoLinkInput>>;
  priority?: InputMaybe<TodoPriority>;
  recurring?: InputMaybe<Scalars['Boolean']['input']>;
  title: Scalars['String']['input'];
};

export type TodoLink = {
  __typename?: 'TodoLink';
  /** Where the GUI should link to, if anywhere (a GUI path or an external URL). */
  href?: Maybe<Scalars['String']['output']>;
  key: Scalars['String']['output'];
  kind: TodoLinkKind;
  /** Display text, resolved on read (the key if the target no longer exists). */
  label: Scalars['String']['output'];
};

export type TodoLinkCount = {
  __typename?: 'TodoLinkCount';
  count: Scalars['Int']['output'];
  key: Scalars['String']['output'];
};

export type TodoLinkInput = {
  key: Scalars['String']['input'];
  kind: TodoLinkKind;
};

export enum TodoLinkKind {
  /** key: planning condition key, e.g. roomPlanPublished */
  Condition = 'CONDITION',
  /** key: ISO date, e.g. 2026-07-13 */
  Day = 'DAY',
  /** key: ancode */
  Exam = 'EXAM',
  /** key: Jira issue key, e.g. PLEX-42 */
  Jira = 'JIRA',
  /** key: mtknr */
  Nta = 'NTA',
  /** key: phase key, e.g. phase1 */
  Phase = 'PHASE',
  /** key: room name */
  Room = 'ROOM',
  /** key: study program shortname */
  StudyProgram = 'STUDY_PROGRAM',
  /** key: ZPA person id */
  Teacher = 'TEACHER',
  /** key: http(s) URL */
  Url = 'URL'
}

export enum TodoPriority {
  High = 'HIGH',
  Low = 'LOW',
  Normal = 'NORMAL'
}

/**
 * Students of an exam that could not be assigned a real room in their slot during
 * room generation (kept out of the planned rooms).
 */
export type UnplacedExam = {
  __typename?: 'UnplacedExam';
  ancode: Scalars['Int']['output'];
  mtknrs: Array<Scalars['String']['output']>;
  /** set if these are NTA students (then mtknrs has exactly one entry). */
  ntaMtknr?: Maybe<Scalars['String']['output']>;
  /** Absolute start time of the exam. */
  starttime?: Maybe<Scalars['Time']['output']>;
};

/** UnplacedExamReason is the reason a single exam ended up unplaced in a generation run. */
export type UnplacedExamReason = {
  __typename?: 'UnplacedExamReason';
  ancode: Scalars['Int']['output'];
  mainExamer: Scalars['String']['output'];
  /** module and main examer of the exam, for display (empty when unknown). */
  module: Scalars['String']['output'];
  reason: Scalars['String']['output'];
};

export type UnseenActivity = {
  __typename?: 'UnseenActivity';
  count: Scalars['Int']['output'];
  semester: Scalars['String']['output'];
};

/**
 * A user is a login identity supplied by the auth proxy (Shibboleth/OIDC, matched by
 * email) together with a role. Users live in the global plexams DB and are the
 * authorization allow-list. Kept strictly separate from the planer (the per-semester
 * email sender identity).
 */
export type User = {
  __typename?: 'User';
  email: Scalars['String']['output'];
  name: Scalars['String']['output'];
  role: Role;
  /**
   * Kürzel (shortname) override; empty when not set — the effective value then
   * defaults to the ZPA teacher shortname (see myAccount).
   */
  shortname: Scalars['String']['output'];
};

/**
 * ValidationFinding is one problem (or note) found by a validator. message is clean
 * text (no ANSI); the optional reference fields let the GUI link a finding to the
 * affected exam / room / slot / invigilator / student and render it as a row.
 */
export type ValidationFinding = {
  __typename?: 'ValidationFinding';
  ancode?: Maybe<Scalars['Int']['output']>;
  /** Stable kind of the finding, where a client offers an action for it. */
  code?: Maybe<Scalars['String']['output']>;
  /** What to do about the finding, as a sentence for the planner. */
  hint?: Maybe<Scalars['String']['output']>;
  invigilatorID?: Maybe<Scalars['Int']['output']>;
  level: ValidationLevel;
  message: Scalars['String']['output'];
  relatedAncodes?: Maybe<Array<Scalars['Int']['output']>>;
  room?: Maybe<Scalars['String']['output']>;
  /** Absolute start time of the affected slot (derived; null when not slot-related). */
  starttime?: Maybe<Scalars['Time']['output']>;
  studentMtknr?: Maybe<Scalars['String']['output']>;
};

/** ValidationLevel classifies a single validation finding. */
export enum ValidationLevel {
  Error = 'ERROR',
  Info = 'INFO',
  Warning = 'WARNING'
}

/**
 * ValidationReport is the structured outcome of one validator. It is delivered on
 * the final RESULT line of the validator's subscription (in LogLine.validation),
 * while the human-readable lines stream before it.
 */
export type ValidationReport = {
  __typename?: 'ValidationReport';
  errorCount: Scalars['Int']['output'];
  findings: Array<ValidationFinding>;
  infoCount: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  ok: Scalars['Boolean']['output'];
  /** Why the validator was skipped, if skipped. */
  skipReason?: Maybe<Scalars['String']['output']>;
  /**
   * True when the validator did not run because the data it checks does not exist yet
   * (e.g. no exam plan, no rooms, no invigilations). Not a failure — render neutrally
   * ("übersprungen"), not as a green pass.
   */
  skipped: Scalars['Boolean']['output'];
  warningCount: Scalars['Int']['output'];
};

export type WorstStudent = {
  __typename?: 'WorstStudent';
  examCount: Scalars['Int']['output'];
  exams: Array<WorstStudentExam>;
  group: Scalars['String']['output'];
  /** Smallest free-days-between over the student's consecutive exams: -2 overlap, -1 same day, 0 adjacent, k = k free days. */
  minFreeDays: Scalars['Int']['output'];
  mtknr: Scalars['String']['output'];
  name: Scalars['String']['output'];
  program: Scalars['String']['output'];
  worstLabel: Scalars['String']['output'];
};

export type WorstStudentExam = {
  __typename?: 'WorstStudentExam';
  ancode: Scalars['Int']['output'];
  durationMinutes: Scalars['Int']['output'];
  module: Scalars['String']['output'];
  starttime: Scalars['Time']['output'];
};

export type ZpaConflict = {
  __typename?: 'ZPAConflict';
  ancode: Scalars['Int']['output'];
  numberOfStuds: Scalars['Int']['output'];
  primussAncodes: Array<PrimussExamAncode>;
};

export type ZpaExam = {
  __typename?: 'ZPAExam';
  ancode: Scalars['Int']['output'];
  duration: Scalars['Int']['output'];
  /** Allowed aids (Hilfsmittel) the examer selected in the ZPA. */
  examMeans: Array<ZpaExamMean>;
  examType: Scalars['String']['output'];
  examTypeFull: Scalars['String']['output'];
  /** Additional aids as free text entered by the examer (may contain Markdown). */
  extraExamMeans: Scalars['String']['output'];
  /**
   * Responsible faculty (Prüfungsplanung), e.g. FK03/FK08/FK12 for external MUC.DAI
   * exams. Empty for our own FK07 exams — the GUI can treat empty as FK07.
   */
  faculty: Scalars['String']['output'];
  groups: Array<Scalars['String']['output']>;
  isRepeaterExam: Scalars['Boolean']['output'];
  mainExamer: Scalars['String']['output'];
  mainExamerID: Scalars['Int']['output'];
  module: Scalars['String']['output'];
  primussAncodes: Array<ZpaPrimussAncodes>;
  semester: Scalars['String']['output'];
  zpaID: Scalars['Int']['output'];
};

export type ZpaExamMean = {
  __typename?: 'ZPAExamMean';
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  shortName: Scalars['String']['output'];
};

export type ZpaExamWithConstraints = {
  __typename?: 'ZPAExamWithConstraints';
  constraints?: Maybe<Constraints>;
  planEntry?: Maybe<PlanEntry>;
  zpaExam: ZpaExam;
};

export type ZpaExamsForType = {
  __typename?: 'ZPAExamsForType';
  exams: Array<ZpaExam>;
  type: Scalars['String']['output'];
};

export type ZpaInvigilator = {
  __typename?: 'ZPAInvigilator';
  hasSubmittedRequirements: Scalars['Boolean']['output'];
  teacher: Teacher;
};

export type ZpaPlanChange = {
  __typename?: 'ZPAPlanChange';
  /** time now; null for REMOVED */
  after?: Maybe<Scalars['Time']['output']>;
  /** the ZPA ancode */
  ancode: Scalars['Int']['output'];
  /** time in the upload; null for ADDED */
  before?: Maybe<Scalars['Time']['output']>;
  kind: ZpaPlanChangeKind;
  mainExamer: Scalars['String']['output'];
  module: Scalars['String']['output'];
  /** the programs (ZPA groups) of the exam */
  programs: Array<Scalars['String']['output']>;
  roomsAfter: Array<Scalars['String']['output']>;
  roomsBefore: Array<Scalars['String']['output']>;
};

export enum ZpaPlanChangeKind {
  /** planned now, not in the upload */
  Added = 'ADDED',
  /** another time */
  Moved = 'MOVED',
  /** in the upload, not planned (or not published) now */
  Removed = 'REMOVED',
  /** same time, other rooms */
  Rooms = 'ROOMS'
}

export type ZpaPlanChanges = {
  __typename?: 'ZPAPlanChanges';
  base: ZpaPlanUpload;
  /** sorted by the earlier of before and after, then ancode */
  changes: Array<ZpaPlanChange>;
};

/** A recorded plan upload to the ZPA, or a base read back from the ZPA (scope zpa). */
export type ZpaPlanUpload = {
  __typename?: 'ZPAPlanUpload';
  /** number of exams in the upload */
  exams: Scalars['Int']['output'];
  id: Scalars['Int']['output'];
  /** exams | exams-rooms | exams-rooms-invigilators | zpa */
  scope: Scalars['String']['output'];
  uploadedAt: Scalars['Time']['output'];
  /** Who uploaded (mail address on the server, operator.* locally). */
  user?: Maybe<Scalars['String']['output']>;
  /** whether the upload carried rooms, so rooms are compared too */
  withRooms: Scalars['Boolean']['output'];
};

export type ZpaPrimussAncodes = {
  __typename?: 'ZPAPrimussAncodes';
  ancode: Scalars['Int']['output'];
  program: Scalars['String']['output'];
};

/** One Primuss exam (per Sammelliste) whose registrations are not or only partly uploaded. */
export type ZpaRegNotSent = {
  __typename?: 'ZPARegNotSent';
  /** the exam in Plexams the registrations belong to (ZPA or joint exam); null if none */
  ancode?: Maybe<Scalars['Int']['output']>;
  kind: ZpaRegNotSentKind;
  mainExamer?: Maybe<Scalars['String']['output']>;
  module?: Maybe<Scalars['String']['output']>;
  primussAncode: Scalars['Int']['output'];
  /** program of the Sammelliste */
  program: Scalars['String']['output'];
  /** names of the students concerned */
  students: Array<Scalars['String']['output']>;
};

export enum ZpaRegNotSentKind {
  /** the student is listed twice for the same ZPA exam; uploaded once */
  Duplicate = 'DUPLICATE',
  /** Sammelliste of a program outside the FK07 (e.g. MUC.DAI); not uploaded */
  OtherFaculty = 'OTHER_FACULTY'
}

/** A registration the ZPA refused on the last upload, prepared for the planner. */
export type ZpaRegRejection = {
  __typename?: 'ZPARegRejection';
  ancode: Scalars['Int']['output'];
  /** the exam from the ZPA list, or the externally owned exam; null if Plexams has neither */
  exam?: Maybe<ZpaExam>;
  /** the exam is owned by another faculty or joint program */
  examExternal: Scalars['Boolean']['output'];
  /** the exam is in the ZPA exam list of this semester */
  examInZPA: Scalars['Boolean']['output'];
  /** the exam is planned by us (selected under exams to plan) */
  examToPlan: Scalars['Boolean']['output'];
  kind: ZpaRegRejectionKind;
  mainExamer?: Maybe<Scalars['String']['output']>;
  /** module name: from the ZPA, else from Primuss; null if neither knows the ancode */
  module?: Maybe<Scalars['String']['output']>;
  mtknr: Scalars['String']['output'];
  /** student name; empty if the student is not among the prepared registrations */
  name: Scalars['String']['output'];
  /** the Primuss programs that list this ancode */
  primussPrograms: Array<Scalars['String']['output']>;
  /** program sent to the ZPA */
  program: Scalars['String']['output'];
  /** the reason in German, for display */
  reason: Scalars['String']['output'];
  /** the ZPA's own message, matriculation number removed */
  zpaMessage: Scalars['String']['output'];
  /** for PROGRAM_MISMATCH: the program the ZPA has on record */
  zpaProgram?: Maybe<Scalars['String']['output']>;
};

export enum ZpaRegRejectionKind {
  /** the ZPA does not know the exam (ancode) in this semester */
  ExamUnknown = 'EXAM_UNKNOWN',
  /**
   * not sent at all: the registration's Primuss exam is connected to no ZPA exam;
   * ancode is then the Primuss ancode and the exam data comes from Primuss
   */
  NotConnected = 'NOT_CONNECTED',
  /** any other reason; zpaMessage carries the ZPA's text */
  Other = 'OTHER',
  /** the ZPA has the student enrolled in a different program than the one sent */
  ProgramMismatch = 'PROGRAM_MISMATCH'
}

export type ZpaStudent = {
  __typename?: 'ZPAStudent';
  email: Scalars['String']['output'];
  firstName: Scalars['String']['output'];
  gender: Scalars['String']['output'];
  greeting: Scalars['String']['output'];
  group: Scalars['String']['output'];
  lastName: Scalars['String']['output'];
  mtknr: Scalars['String']['output'];
};

export type ZpaStudentReg = {
  __typename?: 'ZPAStudentReg';
  ancode: Scalars['Int']['output'];
  mtknr: Scalars['String']['output'];
  program: Scalars['String']['output'];
};

export type ZpaStudentRegError = {
  __typename?: 'ZPAStudentRegError';
  ancode: Scalars['String']['output'];
  exam: Scalars['String']['output'];
  mtknr: Scalars['String']['output'];
  program: Scalars['String']['output'];
  semester: Scalars['String']['output'];
};

/** Result of fetching the ZPA records of registered students that had none stored yet. */
export type ZpaStudentsFetch = {
  __typename?: 'ZPAStudentsFetch';
  /** of those, found in the ZPA and stored. */
  added: Scalars['Int']['output'];
  /** students asked because no ZPA record was stored yet. */
  asked: Scalars['Int']['output'];
  /** why the ZPA could not (fully) be asked; null when it worked. German, for the GUI. */
  error?: Maybe<Scalars['String']['output']>;
  /** of those, unknown to the ZPA (e.g. other faculties). */
  unknown: Scalars['Int']['output'];
};
