import { useNavigate } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';

/**
 * 游客模式功能限制提示组件
 */
export default function GuestPrompt() {
  const navigate = useNavigate();

  return (
    <div className="glass-card rounded-2xl p-6 border border-gold-500/20">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-gold-500/10 flex items-center justify-center flex-shrink-0">
          <Lock className="w-5 h-5 text-gold-400" />
        </div>
        <div className="flex-1">
          <h3 className="text-white font-medium mb-1">登录解锁完整功能</h3>
          <p className="text-sm text-gray-400 mb-3">
            当前为游客模式，仅可查看实时金价。登录后可使用交易、分析、提醒等全部功能。
          </p>
          <button
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-2 text-gold-400 text-sm hover:text-gold-300 transition-colors"
          >
            立即登录 <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}