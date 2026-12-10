import { createRoot } from 'react-dom/client';
import 'tdesign-react/es/style/index.css';
import './styles.css';
import { App } from './App';

// 说明：这里刻意不使用 StrictMode。开发模式下 StrictMode 会把副作用执行两次，
// 而演示情景「加载失败」依赖「只失败一次」的桩行为，重复执行会让错误态一闪而过。
const container = document.getElementById('root');
if (!container) {
  throw new Error('缺少 #root 挂载节点');
}
createRoot(container).render(<App />);
