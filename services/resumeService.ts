import { ref, get, set, onValue, Unsubscribe } from 'firebase/database';
import { db } from '@/lib/firebase';
import { deleteImageByUrl } from '@/lib/imageUtils';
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

// ==========================================
// Education Write Operations (SDLC Clean Architecture)
// ==========================================

export async function addEducation(newEdu: Omit<EducationMe, 'id'>): Promise<void> {
  const current = await getEducations();
  const maxId = current.length > 0 ? Math.max(...current.map((e) => e.id)) : 0;
  const newId = maxId + 1;

  const newItem: EducationMe = {
    ...newEdu,
    id: newId,
  };

  // Append to the next index in the database list
  const nextIndex = current.length;
  await set(ref(db, `education/${nextIndex}`), newItem);
}

export async function updateEducation(index: number, updatedEdu: Omit<EducationMe, 'id'>): Promise<void> {
  const current = await getEducations();
  if (index >= 0 && index < current.length) {
    const originalItem = current[index];
    const updatedItem: EducationMe = {
      ...updatedEdu,
      id: originalItem.id, // Preserve original ID
    };
    // Update only the specific index on Firebase
    await set(ref(db, `education/${index}`), updatedItem);
  } else {
    throw new Error(`Index ${index} is out of bounds for current education list`);
  }
}

export async function deleteEducation(id: number): Promise<void> {
  const current = await getEducations();
  const filtered = current.filter((item) => item.id !== id);

  // Re-generate IDs sequentially starting from 1 to keep IDs clean
  const updatedList = filtered.map((item, index) => ({
    ...item,
    id: index + 1,
  }));

  // Set the entire list back to Firebase to overwrite indices cleanly
  await set(ref(db, 'education'), updatedList.length > 0 ? updatedList : null);
}

export async function saveEducationOrder(reorderedList: EducationMe[]): Promise<void> {
  // Re-generate IDs sequentially starting from 1 to match the new visual order
  const updatedList = reorderedList.map((item, index) => ({
    ...item,
    id: index + 1,
  }));

  // Write the reordered list back to Firebase
  await set(ref(db, 'education'), updatedList.length > 0 ? updatedList : null);
}

// ==========================================
// Experience Write Operations (SDLC Clean Architecture)
// ==========================================

export async function addExperience(newExp: Omit<ExperinceMe, 'id'>): Promise<void> {
  const current = await getExperiences();
  const maxId = current.length > 0 ? Math.max(...current.map((e) => e.id)) : 0;
  const newId = maxId + 1;

  const newItem: ExperinceMe = {
    ...newExp,
    id: newId,
  };

  // Append to the next index in the database list
  const nextIndex = current.length;
  await set(ref(db, `experience/${nextIndex}`), newItem);
}

export async function updateExperience(index: number, updatedExp: Omit<ExperinceMe, 'id'>): Promise<void> {
  const current = await getExperiences();
  if (index >= 0 && index < current.length) {
    const originalItem = current[index];
    const updatedItem: ExperinceMe = {
      ...updatedExp,
      id: originalItem.id, // Preserve original ID
    };
    // Update only the specific index on Firebase
    await set(ref(db, `experience/${index}`), updatedItem);
  } else {
    throw new Error(`Index ${index} is out of bounds for current experience list`);
  }
}

export async function deleteExperience(id: number): Promise<void> {
  const current = await getExperiences();
  const filtered = current.filter((item) => item.id !== id);

  // Re-generate IDs sequentially starting from 1 to keep IDs clean
  const updatedList = filtered.map((item, index) => ({
    ...item,
    id: index + 1,
  }));

  // Set the entire list back to Firebase to overwrite indices cleanly
  await set(ref(db, 'experience'), updatedList.length > 0 ? updatedList : null);
}

export async function saveExperienceOrder(reorderedList: ExperinceMe[]): Promise<void> {
  // Re-generate IDs sequentially starting from 1 to match the new visual order
  const updatedList = reorderedList.map((item, index) => ({
    ...item,
    id: index + 1,
  }));

  // Write the reordered list back to Firebase
  await set(ref(db, 'experience'), updatedList.length > 0 ? updatedList : null);
}

// ==========================================
// Award & Certification Write Operations (SDLC Clean Architecture)
// ==========================================

export async function addAward(newAward: Omit<AwardAndCertificateMe, 'id'>): Promise<void> {
  const current = await getAwards();
  const maxId = current.length > 0 ? Math.max(...current.map((e) => e.id)) : 0;
  const newId = maxId + 1;

  const newItem: AwardAndCertificateMe = {
    ...newAward,
    id: newId,
  };

  // Append to the next index in the database list
  const nextIndex = current.length;
  await set(ref(db, `awardAndCertificateList/${nextIndex}`), newItem);
}

export async function updateAward(index: number, updatedAward: Omit<AwardAndCertificateMe, 'id'>): Promise<void> {
  const current = await getAwards();
  if (index >= 0 && index < current.length) {
    const originalItem = current[index];
    const updatedItem: AwardAndCertificateMe = {
      ...updatedAward,
      id: originalItem.id, // Preserve original ID
    };
    // Update only the specific index on Firebase
    await set(ref(db, `awardAndCertificateList/${index}`), updatedItem);
  } else {
    throw new Error(`Index ${index} is out of bounds for current award list`);
  }
}

export async function deleteAward(id: number): Promise<void> {
  const current = await getAwards();
  const itemToDelete = current.find((item) => item.id === id);

  // Clean up certificate image from Firebase Storage if it exists
  if (itemToDelete && itemToDelete.file) {
    try {
      await deleteImageByUrl(itemToDelete.file);
    } catch (err) {
      console.error("Error deleting award image file from storage:", err);
    }
  }

  const filtered = current.filter((item) => item.id !== id);

  // Re-generate IDs sequentially starting from 1 to keep IDs clean
  const updatedList = filtered.map((item, index) => ({
    ...item,
    id: index + 1,
  }));

  // Set the entire list back to Firebase to overwrite indices cleanly
  await set(ref(db, 'awardAndCertificateList'), updatedList.length > 0 ? updatedList : null);
}

export async function saveAwardOrder(reorderedList: AwardAndCertificateMe[]): Promise<void> {
  // Re-generate IDs sequentially starting from 1 to match the new visual order
  const updatedList = reorderedList.map((item, index) => ({
    ...item,
    id: index + 1,
  }));

  // Write the reordered list back to Firebase
  await set(ref(db, 'awardAndCertificateList'), updatedList.length > 0 ? updatedList : null);
}

// ==========================================
// Portfolio Write Operations (SDLC Clean Architecture)
// ==========================================

export async function addPortfolio(newPortfolio: Omit<PortfolioMe, 'id'>): Promise<void> {
  const current = await getPortfolios();
  const maxId = current.length > 0 ? Math.max(...current.map((e) => e.id)) : 0;
  const newId = maxId + 1;

  const newItem: PortfolioMe = {
    ...newPortfolio,
    id: newId,
  };

  // Append to the next index in the database list
  const nextIndex = current.length;
  await set(ref(db, `portfolioList/${nextIndex}`), newItem);
}

export async function updatePortfolio(index: number, updatedPortfolio: Omit<PortfolioMe, 'id'>): Promise<void> {
  const current = await getPortfolios();
  if (index >= 0 && index < current.length) {
    const originalItem = current[index];
    const updatedItem: PortfolioMe = {
      ...updatedPortfolio,
      id: originalItem.id, // Preserve original ID
    };
    // Update only the specific index on Firebase
    await set(ref(db, `portfolioList/${index}`), updatedItem);
  } else {
    throw new Error(`Index ${index} is out of bounds for current portfolio list`);
  }
}

export async function deletePortfolio(id: number): Promise<void> {
  const current = await getPortfolios();
  const itemToDelete = current.find((item) => item.id === id);

  // Clean up cover image from Firebase Storage if it exists
  if (itemToDelete && itemToDelete.imageUrl) {
    try {
      await deleteImageByUrl(itemToDelete.imageUrl);
    } catch (err) {
      console.error("Error deleting portfolio cover image from storage:", err);
    }
  }

  // Clean up detail image from Firebase Storage if it exists
  if (itemToDelete && itemToDelete.info?.imageUrl) {
    try {
      await deleteImageByUrl(itemToDelete.info.imageUrl);
    } catch (err) {
      console.error("Error deleting portfolio detail image from storage:", err);
    }
  }

  const filtered = current.filter((item) => item.id !== id);

  // Re-generate IDs sequentially starting from 1 to keep IDs clean
  const updatedList = filtered.map((item, index) => ({
    ...item,
    id: index + 1,
  }));

  // Set the entire list back to Firebase to overwrite indices cleanly
  await set(ref(db, 'portfolioList'), updatedList.length > 0 ? updatedList : null);
}

export async function savePortfolioOrder(reorderedList: PortfolioMe[]): Promise<void> {
  // Re-generate IDs sequentially starting from 1 to match the new visual order
  const updatedList = reorderedList.map((item, index) => ({
    ...item,
    id: index + 1,
  }));

  // Write the reordered list back to Firebase
  await set(ref(db, 'portfolioList'), updatedList.length > 0 ? updatedList : null);
}

// ==========================================
// Resume Write Operations (SDLC Clean Architecture)
// ==========================================

export async function addResume(newResume: Omit<ResumeMe, 'id'>): Promise<void> {
  const current = await getMyResumes();
  const maxId = current.length > 0 ? Math.max(...current.map((e) => e.id)) : 0;
  const newId = maxId + 1;

  // Map other resumes to default: false if newResume is set as default
  let updatedList = current.map((item) => ({
    ...item,
    default: newResume.default ? false : item.default,
  }));

  const newItem: ResumeMe = {
    ...newResume,
    id: newId,
  };

  updatedList.push(newItem);

  // Re-generate IDs sequentially starting from 1 to keep IDs clean
  const finalList = updatedList.map((item, index) => ({
    ...item,
    id: index + 1,
  }));

  // Write the entire list back to Firebase to overwrite indices cleanly
  await set(ref(db, 'myResumeList'), finalList);
}

export async function updateResume(index: number, updatedResume: Omit<ResumeMe, 'id'>): Promise<void> {
  const current = await getMyResumes();
  if (index >= 0 && index < current.length) {
    const originalItem = current[index];
    
    // Map list to default: false if updatedResume is default
    const updatedList = current.map((item, i) => {
      if (i === index) {
        return {
          ...updatedResume,
          id: originalItem.id, // Preserve original ID
        };
      }
      return {
        ...item,
        default: updatedResume.default ? false : item.default,
      };
    });

    // Re-generate IDs sequentially starting from 1 to keep IDs clean
    const finalList = updatedList.map((item, idx) => ({
      ...item,
      id: idx + 1,
    }));

    // Set the entire list back to Firebase to overwrite indices cleanly
    await set(ref(db, 'myResumeList'), finalList);
  } else {
    throw new Error(`Index ${index} is out of bounds for current resume list`);
  }
}

export async function deleteResume(id: number): Promise<void> {
  const current = await getMyResumes();
  const itemToDelete = current.find((item) => item.id === id);

  // Clean up PDF document from Firebase Storage if it exists
  if (itemToDelete && itemToDelete.link) {
    try {
      await deleteImageByUrl(itemToDelete.link);
    } catch (err) {
      console.error("Error deleting resume PDF file from storage:", err);
    }
  }

  const filtered = current.filter((item) => item.id !== id);

  // Re-generate IDs sequentially starting from 1 to keep IDs clean
  const updatedList = filtered.map((item, index) => ({
    ...item,
    id: index + 1,
  }));

  // Set the entire list back to Firebase to overwrite indices cleanly
  await set(ref(db, 'myResumeList'), updatedList.length > 0 ? updatedList : null);
}
export async function updateInterests(interests: InterestMe): Promise<void> {
  await set(ref(db, 'interests'), interests);
}
