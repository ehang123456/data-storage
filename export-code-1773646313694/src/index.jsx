import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import App from './App';
import { SessionProvider } from './components/SessionManager';
import 'antd/dist/reset.css';
import './index.css';

// Get the root container
const container = document.getElementById('root');
const root = ReactDOM.createRoot(container);

// Render the application with providers
root.render(
  <React.StrictMode>
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1890ff',
        },
      }}
    >
      <SessionProvider>
        <App />
      </SessionProvider>
    </ConfigProvider>
  </React.StrictMode>
);