export enum PostType {
  InstagramPost = 0,
  InstagramStory = 1,
  FacebookPost = 2,
  TwitterPost = 3,
  LinkedInPost = 4,
  TikTokVideo = 5,
  YouTubeVideo = 6
}

export enum Role {
  Admin = 0,
  Salesperson = 1
}

export enum LeadStatus {
  Commented = 0,
  Contacted = 1, 
  VSLViewed = 2,
  FormSubmitted = 3,
  CallScheduled = 4,
  CallDone = 5,
  ClosedWon = 6,
  ClosedLost = 7,
}

// Updated to match API response
export interface SalesLead {
  id: number;
  name: string;
  postUrl: string;
  userName: string;
  handle: string;
  imageURL: string;
  status: LeadStatus;
}

// API request/response types
export interface AddSalesLead {
  name: string;
  postUrl: string;
  userName: string;
  handle: string;
  imageURL?: string;
  
  status: LeadStatus
}

export interface User {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: Role;
}

export interface AddUser {
  email: string;
  name: string;
  password: string;
  phone: string;
  role: Role;
}

export interface LoginUser {
  email: string;
  password: string;
}

// JWT Token payload structure (you'll need to adjust based on your actual JWT)
export interface JWTPayload {
  sub: string; // user id
  email: string;
  name: string;
  role: Role;
  exp: number;
  iat: number;
}

export interface FacebookPost {
  id: string;
  message: string | null;
  created_time: string;
}

export interface FacebookComment {
  id: string;
  message: string;
  created_time: string;
  from: {
    name: string;
    id: string;
  };
}

export interface Comment {
  id: number;
  commentId: string;
  postId: string;
  postUrl: string;
  message: string;
  userId: string;
  name: string;
  createdTime: number;
}

export interface Post {
  id: number;
  postId: string;
  code: string;
}

export interface GroupedLeads {
  activeLeads: Comment[];
  possibleLeads: Comment[];
  otherLeads: Comment[];
}