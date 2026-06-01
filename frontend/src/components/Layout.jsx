// src/components/Layout.jsx
import { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar  from './Navbar';

const Layout = ({ children, title }) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="d-flex" style={{ minHeight: '100vh', background: '#f8f9fa' }}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <div className="flex-grow-1 d-flex flex-column overflow-hidden">
        <Navbar title={title} />
        <main className="flex-grow-1 p-4 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
