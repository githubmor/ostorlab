
import { FiGithub, FiHeart } from 'react-icons/fi';

export default function AppFooter() {
  return (
    <footer className="mt-10 flex flex-col items-center gap-3 pb-6 text-xs text-slate-500">
      <div className="flex items-center gap-1.5">
        <span>Made with</span>
        <FiHeart className="text-rose-400" />
        <span>by</span>
        <a
          href="https://github.com/githubmor"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-slate-300 transition hover:text-indigo-400"
        >
          githubmor
        </a>
      </div>

      <div className="flex items-center gap-3">
        <a
          href="https://github.com/githubmor/ostorlab"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 transition hover:text-white"
        >
          <FiGithub size={14} />
          GitHub
        </a>

        <span>•</span>

        <span>v{__APP_VERSION__}</span>

        <span>•</span>

        <span>BSD 3-Clause License</span>
      </div>
    </footer>
  );
}
