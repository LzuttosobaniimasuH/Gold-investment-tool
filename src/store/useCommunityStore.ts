import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Post, Comment } from '@/types';
import { mockPosts } from '@/data/mockData';
import { generateId } from '@/utils/format';

interface CommunityState {
  posts: Post[];
  comments: Record<string, Comment[]>;
  addPost: (content: string, tags: string[], username: string, userAvatar: string) => void;
  toggleLike: (postId: string) => void;
  addComment: (postId: string, content: string, username: string, userAvatar: string) => void;
  getPostComments: (postId: string) => Comment[];
}

export const useCommunityStore = create<CommunityState>()(
  persist(
    (set, get) => ({
      posts: mockPosts,
      comments: {},

      addPost: (content: string, tags: string[], username: string, userAvatar: string) => {
        const newPost: Post = {
          id: generateId(),
          userId: 'currentUser',
          username,
          userAvatar,
          content,
          images: [],
          tags,
          likeCount: 0,
          commentCount: 0,
          isLiked: false,
          createdAt: '刚刚',
        };
        set((state) => ({ posts: [newPost, ...state.posts] }));
      },

      toggleLike: (postId: string) => {
        set((state) => ({
          posts: state.posts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  isLiked: !post.isLiked,
                  likeCount: post.isLiked ? post.likeCount - 1 : post.likeCount + 1,
                }
              : post
          ),
        }));
      },

      addComment: (postId: string, content: string, username: string, userAvatar: string) => {
        const newComment: Comment = {
          id: generateId(),
          postId,
          userId: 'currentUser',
          username,
          userAvatar,
          content,
          createdAt: '刚刚',
        };

        set((state) => {
          const postComments = state.comments[postId] || [];
          return {
            comments: {
              ...state.comments,
              [postId]: [newComment, ...postComments],
            },
            posts: state.posts.map((post) =>
              post.id === postId ? { ...post, commentCount: post.commentCount + 1 } : post
            ),
          };
        });
      },

      getPostComments: (postId: string): Comment[] => {
        return get().comments[postId] || [];
      },
    }),
    {
      name: 'community-storage',
    }
  )
);
