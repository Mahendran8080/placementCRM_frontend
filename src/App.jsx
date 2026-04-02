import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Batches from './pages/Batches';
import BatchDetails from './pages/BatchDetails';
import CompanyDetails from './pages/CompanyDetails';

function App() {
  return (
    <>
      <Toaster theme="dark" position="top-right" richColors closeButton />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="batches" element={<Batches />} />
          <Route path="batches/:id" element={<BatchDetails />} />
          <Route path="companies/:id" element={<CompanyDetails />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
