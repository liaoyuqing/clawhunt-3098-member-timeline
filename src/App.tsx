import type { ReactNode } from 'react';
import { HashRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ActivityStubPage } from './pages/ActivityStubPage';
import { BoardsPage } from './pages/BoardsPage';
import { Member360TimelinePage } from './pages/Member360TimelinePage';
import { OpportunityStubPage } from './pages/OpportunityStubPage';

function Shell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const onBoards = location.pathname === '/boards';
  return (
    <div className="shell">
      <header className="shell__bar">
        <div className="shell__brand">
          <span className="shell__logo">MS</span>
          <span>会员空间平台</span>
        </div>
        <nav className="shell__nav" aria-label="原型导航">
          <Link className={`shell__link${onBoards ? '' : ' shell__link--on'}`} to="/members/M-2001/timeline">
            会员 360 · 时间线
          </Link>
          <Link className={`shell__link${onBoards ? ' shell__link--on' : ''}`} to="/boards">
            状态画板
          </Link>
        </nav>
        <span className="shell__badge">原型 · 虚构数据</span>
      </header>
      <div className="shell__body">{children}</div>
      <footer className="shell__foot">
        所有会员、企业、联系人与金额均为虚构演示数据；金额以「分」为单位存储，展示时格式化为两位小数。
      </footer>
    </div>
  );
}

function NotFound() {
  return (
    <div className="page">
      <h1 className="page-head__title">页面不存在</h1>
      <p className="page-head__meta">请从左侧导航进入会员 360 时间线或状态画板。</p>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Navigate to="/members/M-2001/timeline" replace />} />
        <Route path="/members/:memberId/timeline" element={<Member360TimelinePage />} />
        <Route path="/opportunities/:opportunityId" element={<OpportunityStubPage />} />
        <Route path="/activities/:activityId" element={<ActivityStubPage />} />
        <Route path="/boards" element={<BoardsPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Shell>
  );
}

export function App() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}
