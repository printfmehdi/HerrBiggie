import { Counter } from "./components/Counter";
import { FetchData } from "./components/FetchData";
import ProductsPage from './pages/ProductsPage';
import OrderPage from "./pages/OrderPage";
import SuccessPage from "./pages/SuccessPage";
import MyOrdersPage from "./pages/MyOrdersPage";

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
  { path: '/my-orders',

     element: <MyOrdersPage /> 
  },
];

export default AppRoutes;
