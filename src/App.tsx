import { HashRouter, Route, Routes } from 'react-router-dom';
import { FavoritesProvider } from './components/FavoritesContext';
import { AppProvider, useApp } from './store/AppContext';
import AppLayout from './components/AppLayout';
import PhoneFrame from './components/PhoneFrame';
import Welcome from './pages/Welcome';
import { Login, Register } from './pages/Auth';
import HomeBuyer from './pages/HomeBuyer';
import HomeArtisan from './pages/HomeArtisan';
import Explore from './pages/Explore';
import ArtisanProfile from './pages/ArtisanProfile';
import ProductDetail from './pages/ProductDetail';
import SellerDashboard from './pages/SellerDashboard';
import SellerProducts from './pages/SellerProducts';
import ProductForm from './pages/ProductForm';
import SellerOrders from './pages/SellerOrders';
import SellerReviews from './pages/SellerReviews';
import SellerAgenda from './pages/SellerAgenda';
import SellerReports from './pages/SellerReports';
import SellerSales from './pages/SellerSales';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Favorites from './pages/Favorites';
import Profile from './pages/Profile';
import Feed from './pages/Feed';
import CreatePost from './pages/CreatePost';
import Assistant from './pages/Assistant';
import BrandEditor from './pages/BrandEditor';
import Chat from './pages/Chat';
import Commissions, { CommissionsList } from './pages/Commissions';
import CommissionForm from './pages/CommissionForm';
import Wallet from './pages/Wallet';
import Fairs from './pages/Fairs';
import FairsMap from './pages/FairsMap';
import { Notifications, OrderFeedback, Tracking } from './pages/OrderExperience';
import { AccessibilitySettings, Plans } from './pages/Preferences';
import { BrandStory, ProducerTerms, PromoteProduct, PublishFair } from './pages/ProducerLaunch';
import FairDetail from './pages/FairDetail';
import HelpCenter from './pages/HelpCenter';
import NotFound from './pages/NotFound';

function Home() {
  return useApp().mode === 'produtora' ? <HomeArtisan /> : <HomeBuyer />;
}

export default function App() {
  return (
    <HashRouter>
      <AppProvider>
        <FavoritesProvider>
          <PhoneFrame>
            <Routes>
              <Route path="/" element={<Welcome />} />
              <Route path="/entrar" element={<Login />} />
              <Route path="/cadastro" element={<Register />} />
              <Route element={<AppLayout />}>
                <Route path="/inicio" element={<Home />} />
                <Route path="/explorar" element={<Explore />} />
                <Route path="/feed" element={<Feed />} />
                <Route path="/artesana/:id" element={<ArtisanProfile />} />
                <Route path="/produtos/:id" element={<ProductDetail />} />
                <Route path="/sacola" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/pedidos" element={<Orders />} />
                <Route path="/pedidos/:id" element={<Tracking />} />
                <Route path="/pedidos/:id/reclamacao" element={<OrderFeedback />} />
                <Route path="/pedidos/:id/avaliar" element={<OrderFeedback review />} />
                <Route path="/encomendas" element={<Commissions />} />
                <Route path="/encomendas/:id" element={<Tracking />} />
                <Route path="/encomenda/nova" element={<CommissionForm />} />
                <Route path="/favoritos" element={<Favorites />} />
                <Route path="/perfil" element={<Profile />} />
                <Route path="/criar" element={<CreatePost />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/chat/:id" element={<Chat />} />
                <Route path="/assistente" element={<Assistant />} />
                <Route path="/assistente/precificacao" element={<Assistant />} />
                <Route path="/assistente/identidade" element={<Assistant />} />
                <Route path="/perfil-marca" element={<BrandEditor />} />
                <Route path="/carteira" element={<Wallet />} />
                <Route path="/feiras" element={<Fairs />} />
                <Route path="/feiras/:id" element={<FairDetail />} />
                <Route path="/mapa" element={<FairsMap />} />
                <Route path="/vender" element={<SellerDashboard />} />
                <Route path="/vender/boas-vindas" element={<ProducerTerms />} />
                <Route path="/vender/boas-vindas/historia" element={<BrandStory />} />
                <Route path="/vender/impulsionar" element={<PromoteProduct />} />
                <Route path="/vender/feiras/nova" element={<PublishFair />} />
                <Route path="/vender/produtos" element={<SellerProducts />} />
                <Route path="/vender/produtos/novo" element={<ProductForm />} />
                <Route path="/vender/produtos/:id" element={<ProductForm />} />
                <Route path="/vender/pedidos" element={<SellerOrders />} />
                <Route path="/vender/avaliacoes" element={<SellerReviews />} />
                <Route path="/vender/vendas" element={<SellerSales />} />
                <Route path="/vender/relatorios" element={<SellerReports />} />
                <Route path="/vender/agenda" element={<SellerAgenda />} />
                <Route path="/vender/encomendas" element={<CommissionsList sellerView />} />
                <Route path="/vender/chat" element={<Chat sellerView />} />
                <Route path="/vender/chat/:id" element={<Chat sellerView />} />
                <Route path="/notificacoes" element={<Notifications />} />
                <Route path="/configuracoes" element={<AccessibilitySettings />} />
                <Route path="/ajuda" element={<HelpCenter />} />
                <Route path="/planos" element={<Plans />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </PhoneFrame>
        </FavoritesProvider>
      </AppProvider>
    </HashRouter>
  );
}
