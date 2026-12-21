import { ConfigProvider, App as AntApp } from 'antd';
import viVN from 'antd/locale/vi_VN';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import store from './redux/store';
import { antdTheme } from './theme';

dayjs.locale('vi');

async function start() {
  if (import.meta.env.VITE_USE_MOCK === 'true') {
    const { setupMock } = await import('./mocks/setupMock');
    setupMock();
  }
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <Provider store={store}>
        <ConfigProvider theme={antdTheme} locale={viVN}>
          <AntApp>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </AntApp>
        </ConfigProvider>
      </Provider>
    </React.StrictMode>,
  );
}

start();
