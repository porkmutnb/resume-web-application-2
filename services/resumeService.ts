import { ref, get, onValue, Unsubscribe } from 'firebase/database';
import { db } from '@/lib/firebase';
import {
  ProfileMe,
  AboutMe,
  ContactMe,
  SkillMe,
  ResumeMe,
  PortfolioMe,
  InterestMe,
  ExperinceMe,
  EducationMe,
  AwardAndCertificateMe,
  ResumeData,
  SocialMedia,
} from '@/types/resume';

// Helper function to format database lists reliably
function formatList<T>(val: unknown): T[] {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val.filter(Boolean) as T[];
  }
  if (typeof val === 'object') {
    return Object.values(val) as T[];
  }
  return [];
}

// ==========================================
// Promise-based APIs (ideal for Server Components & Actions)
// ==========================================

export async function getProfile(): Promise<ProfileMe | null> {
  const snapshot = await get(ref(db, 'profile'));
  return snapshot.exists() ? (snapshot.val() as ProfileMe) : null;
}

export async function getAbout(): Promise<AboutMe | null> {
  const snapshot = await get(ref(db, 'aboutMe'));
  return snapshot.exists() ? (snapshot.val() as AboutMe) : null;
}

export async function getContact(): Promise<ContactMe | null> {
  const snapshot = await get(ref(db, 'contactMe'));
  if (!snapshot.exists()) return null;
  const val = snapshot.val() as any;
  return {
    ...val,
    socialMediaList: formatList<SocialMedia>(val.socialMediaList),
  };
}

export async function getSkills(): Promise<SkillMe | null> {
  const snapshot = await get(ref(db, 'skills'));
  return snapshot.exists() ? (snapshot.val() as SkillMe) : null;
}

export async function getMyResumes(): Promise<ResumeMe[]> {
  const snapshot = await get(ref(db, 'myResumeList'));
  return formatList<ResumeMe>(snapshot.val());
}

export async function getPortfolios(): Promise<PortfolioMe[]> {
  const snapshot = await get(ref(db, 'portfolioList'));
  return formatList<PortfolioMe>(snapshot.val());
}

export async function getInterests(): Promise<InterestMe | null> {
  const snapshot = await get(ref(db, 'interests'));
  return snapshot.exists() ? (snapshot.val() as InterestMe) : null;
}

export async function getExperiences(): Promise<ExperinceMe[]> {
  const snapshot = await get(ref(db, 'experience'));
  return formatList<ExperinceMe>(snapshot.val());
}

export async function getEducations(): Promise<EducationMe[]> {
  const snapshot = await get(ref(db, 'education'));
  return formatList<EducationMe>(snapshot.val());
}

export async function getAwards(): Promise<AwardAndCertificateMe[]> {
  const snapshot = await get(ref(db, 'awardAndCertificateList'));
  return formatList<AwardAndCertificateMe>(snapshot.val());
}

// Fetch all resume data (useful for a complete initial payload or server rendering)
export async function getAllResumeData(): Promise<ResumeData> {
  const snapshot = await get(ref(db, '/'));
  if (!snapshot.exists()) return {};
  const val = snapshot.val() as Record<string, unknown>;

  return {
    profile: val.profile ? (val.profile as ProfileMe) : undefined,
    interest: val.interests ? (val.interests as InterestMe) : undefined,
    education: formatList<EducationMe>(val.education),
    experince: formatList<ExperinceMe>(val.experience),
    skill: val.skills ? (val.skills as SkillMe) : undefined,
    awardAndCertificateList: formatList<AwardAndCertificateMe>(val.awardAndCertificateList),
    portfolioList: formatList<PortfolioMe>(val.portfolioList),
    myResumeList: formatList<ResumeMe>(val.myResumeList),
    contact: val.contactMe ? (val.contactMe as ContactMe) : undefined,
    about: val.aboutMe ? (val.aboutMe as AboutMe) : undefined,
  };
}

// ==========================================
// Subscription-based Realtime APIs (ideal for Client Components)
// ==========================================

export function subscribeToProfile(callback: (data: ProfileMe | null) => void): Unsubscribe {
  return onValue(ref(db, 'profile'), (snapshot) => {
    callback(snapshot.exists() ? (snapshot.val() as ProfileMe) : null);
  });
}

export function subscribeToAbout(callback: (data: AboutMe | null) => void): Unsubscribe {
  return onValue(ref(db, 'aboutMe'), (snapshot) => {
    callback(snapshot.exists() ? (snapshot.val() as AboutMe) : null);
  });
}

export function subscribeToContact(callback: (data: ContactMe | null) => void): Unsubscribe {
  return onValue(ref(db, 'contactMe'), (snapshot) => {
    if (!snapshot.exists()) {
      callback(null);
      return;
    }
    const val = snapshot.val() as any;
    callback({
      ...val,
      socialMediaList: formatList<SocialMedia>(val.socialMediaList),
    });
  });
}

export function subscribeToSkills(callback: (data: SkillMe | null) => void): Unsubscribe {
  return onValue(ref(db, 'skills'), (snapshot) => {
    callback(snapshot.exists() ? (snapshot.val() as SkillMe) : null);
  });
}

export function subscribeToMyResumes(callback: (data: ResumeMe[]) => void): Unsubscribe {
  return onValue(ref(db, 'myResumeList'), (snapshot) => {
    callback(formatList<ResumeMe>(snapshot.val()));
  });
}

export function subscribeToPortfolios(callback: (data: PortfolioMe[]) => void): Unsubscribe {
  return onValue(ref(db, 'portfolioList'), (snapshot) => {
    callback(formatList<PortfolioMe>(snapshot.val()));
  });
}

export function subscribeToInterests(callback: (data: InterestMe | null) => void): Unsubscribe {
  return onValue(ref(db, 'interests'), (snapshot) => {
    callback(snapshot.exists() ? (snapshot.val() as InterestMe) : null);
  });
}

export function subscribeToExperiences(callback: (data: ExperinceMe[]) => void): Unsubscribe {
  return onValue(ref(db, 'experience'), (snapshot) => {
    callback(formatList<ExperinceMe>(snapshot.val()));
  });
}

export function subscribeToEducations(callback: (data: EducationMe[]) => void): Unsubscribe {
  return onValue(ref(db, 'education'), (snapshot) => {
    callback(formatList<EducationMe>(snapshot.val()));
  });
}

export function subscribeToAwards(callback: (data: AwardAndCertificateMe[]) => void): Unsubscribe {
  return onValue(ref(db, 'awardAndCertificateList'), (snapshot) => {
    callback(formatList<AwardAndCertificateMe>(snapshot.val()));
  });
}

// Subscribe to all resume data updates
export function subscribeToAllResumeData(callback: (data: ResumeData) => void): Unsubscribe {
  return onValue(ref(db, '/'), (snapshot) => {
    if (!snapshot.exists()) {
      callback({});
      return;
    }
    const val = snapshot.val() as Record<string, unknown>;
    callback({
      profile: val.profile ? (val.profile as ProfileMe) : undefined,
      interest: val.interests ? (val.interests as InterestMe) : undefined,
      education: formatList<EducationMe>(val.education),
      experince: formatList<ExperinceMe>(val.experience),
      skill: val.skills ? (val.skills as SkillMe) : undefined,
      awardAndCertificateList: formatList<AwardAndCertificateMe>(val.awardAndCertificateList),
      portfolioList: formatList<PortfolioMe>(val.portfolioList),
      myResumeList: formatList<ResumeMe>(val.myResumeList),
      contact: val.contactMe ? (val.contactMe as ContactMe) : undefined,
      about: val.aboutMe ? (val.aboutMe as AboutMe) : undefined,
    });
  });
}
