export type TeacherClassSummary = {
  id: string;
  className: string;
  studentCount: number;
  createdAt: string;
};

export type TeacherClassStudent = {
  name: string;
  email: string;
  studentRollNumber: string;
};

export type TeacherClassDetail = {
  id: string;
  className: string;
  students: TeacherClassStudent[];
};

export type TeacherNotification = {
  id: string;
  title: string;
  body: string;
  createdBy: string;
  authorName: string;
  createdAt: string;
  read: boolean;
};
