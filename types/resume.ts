export interface ResumeData {
  profile?: ProfileMe;
  interest?: InterestMe;
  education?: EducationMe[];
  experince?: ExperinceMe[]; // Spelled "experince" in Angular code to match Firebase keys
  skill?: SkillMe;
  awardAndCertificateList?: AwardAndCertificateMe[];
  portfolioList?: PortfolioMe[];
  myResumeList?: ResumeMe[];
  contact?: ContactMe;
  about?: AboutMe;
}

export interface ProfileMe {
  firstName: string;
  lastName: string;
  nickName: string;
  introduce: string;
  profile?: string;
  position?: string;
}

export interface EducationMe {
  id: number;
  name: string;
  depart: string;
  studiesYear: string;
  graduateYear: string;
  gpa: string;
  visible: boolean;
}

export interface ExperinceMe {
  id: number;
  name: string;
  client?: string;
  position: string;
  detail?: ExperinceDetailMe;
  startDate: string;
  endDate: string;
  visible: boolean;
}

export interface ExperinceDetailMe {
  project?: string;
  responsibility?: string;
}

export interface SkillMe {
  tools: string[];
  workflows: string[];
}

export interface PortfolioMe {
  id: number;
  name: string;
  detail: string;
  imageUrl: string;
  imagePreview?: unknown;
  info: FolioInfo;
}

export interface FolioInfo {
  describtion: string; // Spelled "describtion" (with 'b') in Angular code to match Firebase keys
  imageUrl: string;
  imagePreview?: unknown;
  linkto: FolioInfoDetail;
}

export interface FolioInfoDetail {
  name: string;
  url: string;
}

export interface ResumeMe {
  id: number;
  name: string;
  link: string;
  newFile?: unknown;
  default: boolean;
  visible: boolean;
}

export interface ContactMe {
  email: string;
  phone: string;
  socialMediaList: SocialMedia[];
}

export interface SocialMedia {
  id: number;
  name: string;
  username: string;
  link: string;
  visible: boolean;
}

export interface AwardAndCertificateMe {
  id: number;
  name: string;
  description: string;
  file: string;
  filePreview?: unknown;
  visible: boolean;
}

export interface AboutMe {
  celebrityFavoriteList: CelebrityFavorite[];
  description: string;
  hobbies: string[];
}

export interface CelebrityFavorite {
  id: number;
  name: string;
  link: string;
}

export interface InterestMe {
  paragraphList: string[];
}
