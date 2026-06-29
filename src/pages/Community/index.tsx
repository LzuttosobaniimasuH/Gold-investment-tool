import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Send,
  Image,
  Hash,
  MoreHorizontal,
  TrendingUp,
  Users,
  Flame,
  UserPlus,
} from 'lucide-react';
import { useCommunityStore } from '@/store/useCommunityStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useNavigate } from 'react-router-dom';

const Community: React.FC = () => {
  const navigate = useNavigate();
  const { posts, toggleLike, addPost } = useCommunityStore();
  const { isAuthenticated, user } = useAuthStore();
  const [newPostContent, setNewPostContent] = useState('');
  const [showPostInput, setShowPostInput] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const hotTags = ['金价上涨', '定投策略', '技术分析', '新手求助', '经验分享', '行情分析'];

  const handlePost = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!newPostContent.trim()) return;

    addPost(newPostContent, selectedTags, user?.username || '匿名用户', user?.avatar || '');
    setNewPostContent('');
    setSelectedTags([]);
    setShowPostInput(false);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-white">
            社区交流
          </h1>
          <p className="text-gray-400 mt-1">与黄金投资者分享经验、交流心得</p>
        </div>
        <button
          onClick={() => setShowPostInput(!showPostInput)}
          className="btn-gold px-6 py-3 rounded-xl flex items-center gap-2"
        >
          <Send className="w-5 h-5" />
          发布动态
        </button>
      </div>

      {showPostInput && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="glass-card rounded-2xl p-6"
        >
          <div className="flex gap-4">
            <img
              src={user?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}
              alt="avatar"
              className="w-12 h-12 rounded-full border-2 border-gold-500/50"
            />
            <div className="flex-1">
              <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="分享你的投资心得..."
                className="w-full input-gold p-4 rounded-xl resize-none h-32 text-white placeholder-gray-500"
              />

              <div className="mt-3">
                <p className="text-sm text-gray-400 mb-2 flex items-center gap-1">
                  <Hash className="w-4 h-4" />
                  添加话题标签
                </p>
                <div className="flex flex-wrap gap-2">
                  {hotTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                        selectedTags.includes(tag)
                          ? 'bg-gold-500/20 text-gold-400 border border-gold-500/30'
                          : 'bg-white/5 text-gray-400 border border-white/10 hover:border-white/20'
                      }`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between mt-4">
                <div className="flex gap-2">
                  <button className="p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-gold-400 transition-colors">
                    <Image className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowPostInput(false)}
                    className="px-4 py-2 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={handlePost}
                    disabled={!newPostContent.trim()}
                    className="btn-gold px-6 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    发布
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-4">
          {posts.map((post, index) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="glass-card rounded-2xl p-6 card-hover"
            >
              <div className="flex items-start gap-4">
                <img
                  src={post.userAvatar}
                  alt={post.username}
                  className="w-12 h-12 rounded-full border-2 border-gold-500/30"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-white">{post.username}</span>
                      <span className="text-sm text-gray-500">{post.createdAt}</span>
                    </div>
                    <button className="p-1 rounded-lg hover:bg-white/5 text-gray-500">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </div>

                  <p className="text-gray-200 mt-3 leading-relaxed whitespace-pre-wrap">
                    {post.content}
                  </p>

                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 text-xs rounded-md bg-gold-500/10 text-gold-400"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-6 mt-4 pt-4 border-t border-white/5">
                    <button
                      onClick={() => toggleLike(post.id)}
                      className={`flex items-center gap-2 transition-colors ${
                        post.isLiked
                          ? 'text-red-400'
                          : 'text-gray-400 hover:text-red-400'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
                      <span className="text-sm">{post.likeCount}</span>
                    </button>

                    <button className="flex items-center gap-2 text-gray-400 hover:text-gold-400 transition-colors">
                      <MessageCircle className="w-5 h-5" />
                      <span className="text-sm">{post.commentCount}</span>
                    </button>

                    <button className="flex items-center gap-2 text-gray-400 hover:text-gold-400 transition-colors">
                      <Share2 className="w-5 h-5" />
                      <span className="text-sm">分享</span>
                    </button>

                    <button className="ml-auto text-gray-400 hover:text-gold-400 transition-colors">
                      <Bookmark className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-400" />
              热门话题
            </h3>
            <div className="space-y-3">
              {hotTags.slice(0, 6).map((tag, index) => (
                <div
                  key={tag}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      index < 3 ? 'bg-gold-500/20 text-gold-400' : 'bg-white/10 text-gray-400'
                    }`}>
                      {index + 1}
                    </span>
                    <span className="text-sm text-gray-300">#{tag}</span>
                  </div>
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-400" />
              推荐关注
            </h3>
            <div className="space-y-4">
              {[
                { name: '黄金老司机', avatar: 'gold1', desc: '资深黄金投资者' },
                { name: '技术流小王', avatar: 'gold3', desc: '技术分析达人' },
                { name: '稳健投资者', avatar: 'gold2', desc: '定投策略专家' },
              ].map((u) => (
                <div key={u.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${u.avatar}`}
                      alt={u.name}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <p className="text-sm font-medium text-white">{u.name}</p>
                      <p className="text-xs text-gray-500">{u.desc}</p>
                    </div>
                  </div>
                  <button className="p-1.5 rounded-lg bg-gold-500/10 text-gold-400 hover:bg-gold-500/20 transition-colors">
                    <UserPlus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card-gold rounded-2xl p-6">
            <h3 className="font-semibold text-gold-400 mb-2">社区公约</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>• 理性交流，不做投资建议</li>
              <li>• 尊重他人，文明发言</li>
              <li>• 禁止广告和垃圾信息</li>
              <li>• 分享真实投资经验</li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Community;
