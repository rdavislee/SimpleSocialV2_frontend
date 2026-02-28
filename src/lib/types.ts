export interface User {
  _id: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface Profile {
  _id: string;
  userId: string;
  username: string;
  name: string;
  bio?: string;
  profilePictureUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  _id: string;
  author: Profile;
  content: {
    imageUrl: string;
    caption?: string;
  };
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  postId: string;
  author: Profile;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  _id: string;
  sender: Profile;
  recipient: Profile;
  content: {
    text?: string;
    photoUrl?: string;
  };
  createdAt: string;
  updatedAt: string;
}