// import { Home } from "./components/Home";
import { Counter } from "./components/Counter";
import { FetchData } from "./components/FetchData";
import ProductsPage from './pages/ProductsPage';
import OrderPage from "./pages/OrderPage";
import SuccessPage from "./pages/SuccessPage";

const AppRoutes = [
  {
    index: true,
    element: <ProductsPage />
  },
  {
    path: '/counter',
    element: <Counter />
  },
  {
    path: '/fetch-data',
    element: <FetchData />
  },
  {
    path: '/products',
    element: <ProductsPage />
  },
  {
    path : '/order',
    element: <OrderPage />
  },
  { 
    path: '/success',
     element: <SuccessPage/> 
  },
];

export default AppRoutes;
